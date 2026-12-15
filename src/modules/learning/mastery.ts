import type { Facet, Lesson } from "@/modules/content/schema";
import type { Grade } from "./grading";
import { COMPETENCES, type Competence } from "./competences";
import { retrievability, type MemoryCard } from "./memory";

export { COMPETENCES, type Competence };

export type FacetStatus = "new" | "learning" | "known";

/** "known" só depois de pelo menos uma revisão espaçada bem-sucedida (não na sessão em que aprendeu). */
export function facetStatus(card: MemoryCard | null): FacetStatus {
  if (!card || card.reps === 0) return "new";
  const inReview = card.state === 2;
  return inReview && (card.spacedHits ?? 0) >= 1 ? "known" : "learning";
}

export const FACET_TO_COMPETENCE: Record<Facet, Competence> = {
  meaning_recognition: "vocabulary",
  meaning_recall: "vocabulary",
  usage: "grammar",
  reading: "reading",
  writing: "writing",
  listening: "listening",
};

export type CompetenceScore = {
  /** Média da probabilidade de lembrar; null = ainda sem dados. Itens "aprendendo" contam 0. */
  score: number | null;
  known: number;
  learning: number;
  measured?: false;
};

export async function competenceScores(
  entries: { facet: Facet; card: MemoryCard | null }[],
  now: Date,
): Promise<Record<Competence, CompetenceScore>> {
  const sums = new Map<Competence, { total: number; n: number; known: number; learning: number }>();
  for (const { facet, card } of entries) {
    const status = facetStatus(card);
    if (status === "new" || !card) continue;
    const comp = FACET_TO_COMPETENCE[facet];
    const acc = sums.get(comp) ?? { total: 0, n: 0, known: 0, learning: 0 };
    acc.n += 1;
    if (status === "known") {
      acc.known += 1;
      acc.total += await retrievability(card, now);
    } else {
      acc.learning += 1;
    }
    sums.set(comp, acc);
  }

  const out = {} as Record<Competence, CompetenceScore>;
  for (const comp of COMPETENCES) {
    const acc = sums.get(comp);
    out[comp] = acc ? { score: acc.total / acc.n, known: acc.known, learning: acc.learning } : { score: null, known: 0, learning: 0 };
  }
  // Sem avaliação confiável de pronúncia no MVP: nunca inventar nota.
  out.pronunciation = { score: null, known: 0, learning: 0, measured: false };
  return out;
}

/** Fração de revisões vencidas que o aluno lembrou (qualquer nota exceto again). */
export function retentionRate(grades: Grade[]): number | null {
  if (grades.length === 0) return null;
  return grades.filter((g) => g !== "again").length / grades.length;
}

/** Aula dominada: todas as habilidades que os exercícios do percurso treinam estão conhecidas. */
export function isLessonMastered(lesson: Lesson, statusOf: (itemId: string, facet: Facet) => FacetStatus): boolean {
  const targets = lesson.exercises.filter((ex) => !ex.variantOf && !ex.drillFor).flatMap((ex) => ex.targets);
  return targets.length > 0 && targets.every((t) => statusOf(t.itemId, t.facet) === "known");
}
