import type { ExerciseDefinition, Facet } from "@/modules/content/schema";
import { evaluateExercise, type Evaluation } from "@/modules/exercises/evaluate";
import type { InstructionLocale } from "@/modules/i18n/locales";
import { gradeAttempt, type Grade } from "@/modules/learning/grading";
import { createMemory, reviewMemory, type MemoryCard, type ReviewLogEntry } from "@/modules/learning/memory";

export type MemoryKey = { itemId: string; facet: Facet };

/** Persistência necessária para registrar uma tentativa. A implementação real usa o Supabase com RLS. */
export interface LearningRepo {
  insertAttempt(row: {
    exerciseId: string;
    answer: unknown;
    correct: boolean;
    score: number;
    timeMs: number;
    hintsUsed: number;
    confidence: "sure" | "guess" | null;
  }): Promise<{ id: string }>;
  insertErrorEvents(rows: { attemptId: string; itemId: string | null; tag: string }[]): Promise<void>;
  getMemoryCards(keys: MemoryKey[]): Promise<Map<string, MemoryCard>>;
  saveMemory(key: MemoryKey, card: MemoryCard, grade: Grade, revlog: ReviewLogEntry): Promise<void>;
}

export const memoryKey = (k: MemoryKey) => `${k.itemId}|${k.facet}`;

export type AttemptInput = {
  answer: unknown;
  timeMs: number;
  hintsUsed: number;
  /** 1 = primeira resposta a este exercício nesta exibição. Só a primeira conta para o FSRS. */
  attemptNumber: number;
  confidence?: "sure" | "guess";
};

function itemFromTag(tag: string, fallback: string | null) {
  return tag.startsWith("miss:") ? tag.split(":")[1] : fallback;
}

async function applyMemory(repo: LearningRepo, exercise: ExerciseDefinition, grade: Grade, now: Date) {
  const keys = exercise.targets.map((t) => ({ itemId: t.itemId, facet: t.facet }));
  const cards = await repo.getMemoryCards(keys);
  for (const key of keys) {
    const current = cards.get(memoryKey(key)) ?? (await createMemory(now));
    const { card, revlog } = await reviewMemory(current, grade, now);
    await repo.saveMemory(key, card, grade, revlog);
  }
}

export async function processAttempt(
  repo: LearningRepo,
  exercise: ExerciseDefinition,
  input: AttemptInput,
  now: Date,
  locale: InstructionLocale = "pt-BR",
): Promise<Evaluation & { grade: Grade | null }> {
  const evaluation = evaluateExercise(exercise, input.answer, locale);
  const attempt = await repo.insertAttempt({
    exerciseId: exercise.id,
    answer: input.answer,
    correct: evaluation.correct,
    score: evaluation.score,
    timeMs: input.timeMs,
    hintsUsed: input.hintsUsed,
    confidence: input.confidence ?? null,
  });

  if (evaluation.errorTags.length > 0) {
    const fallback = exercise.targets[0]?.itemId ?? null;
    await repo.insertErrorEvents(
      evaluation.errorTags.map((tag) => ({ attemptId: attempt.id, itemId: itemFromTag(tag, fallback), tag })),
    );
  }

  let grade: Grade | null = null;
  if (input.attemptNumber === 1 && !evaluation.needsSelfCheck) {
    grade = gradeAttempt({
      type: exercise.type,
      correct: evaluation.correct,
      hintsUsed: input.hintsUsed,
      attemptNumber: input.attemptNumber,
      timeMs: input.timeMs,
      confidence: input.confidence,
    });
    await applyMemory(repo, exercise, grade, now);
  }
  return { ...evaluation, grade };
}

/**
 * O aluno comparou a própria resposta livre com o modelo. "Igual" vale no máximo hard.
 * Como em processAttempt, só a primeira tentativa conta para o FSRS: refazer não agenda de novo.
 */
export async function processSelfCheck(
  repo: LearningRepo,
  exercise: ExerciseDefinition,
  matches: boolean,
  now: Date,
  attemptNumber = 1,
): Promise<Grade | null> {
  if (attemptNumber > 1) return null;
  const grade: Grade = matches ? "hard" : "again";
  await applyMemory(repo, exercise, grade, now);
  return grade;
}
