import type { ExerciseDefinition } from "@/modules/content/schema";
import { evaluateExercise } from "@/modules/exercises/evaluate";
import { FACET_TO_COMPETENCE, type Competence } from "./mastery";
import { MISSION_PASS } from "./mission-rules";

export { MISSION_PASS };

/** Uma tentativa gravada, em qualquer ordem. */
export type MissionAttempt = { exerciseId: string; answer: unknown; createdAt: string };

export type MissionResult = {
  /** Só as competências medidas nesta rodada. */
  scores: Partial<Record<Competence, number>>;
  /** Competências que a Missão avalia, mas que não deu para medir (ex.: escuta sem áudio). */
  notMeasured: Competence[];
  passed: boolean;
};

/** O que fica em lesson_progress.mission. */
export type MissionState = { startedAt: string; passedAt?: string; result?: MissionResult };

/** Competências que um exercício avalia. Falar numa situação conta como conversação; o resto vem dos alvos. */
export function exerciseCompetences(ex: ExerciseDefinition): Competence[] {
  if (ex.type === "roleplay" || ex.type === "register_choice" || ex.type === "sentence_production") return ["conversation"];
  const out = new Set<Competence>(ex.targets.map((t) => FACET_TO_COMPETENCE[t.facet]));
  if (ex.type === "dictation") out.add("listening");
  return [...out];
}

const needsAudio = (ex: ExerciseDefinition) => ex.type === "audio_to_text" || ex.type === "dictation";

/** Uma resposta gravada em formato antigo não pode travar a conclusão: fica fora da conta. */
function safeEvaluate(ex: ExerciseDefinition, answer: unknown) {
  try {
    return evaluateExercise(ex, answer);
  } catch {
    return null;
  }
}

/**
 * Nota da Missão, calculada no servidor a partir das tentativas gravadas desde o início da rodada.
 * - Vale a primeira tentativa de cada exercício (a variante da trilha conta pelo exercício base).
 * - A resposta é corrigida de novo aqui; nada vindo do navegador é aceito como nota.
 * - Resposta livre não reconhecida não é erro com certeza: fica fora da conta.
 * - Exercício de áudio sem resposta = não medido (aparelho sem voz). Outro exercício sem resposta = zero.
 * - O passo de fala não é exercício e nunca entra na nota.
 */
export function scoreMission(exercises: ExerciseDefinition[], attempts: MissionAttempt[], startedAt: string): MissionResult {
  const start = new Date(startedAt).getTime();
  const byId = new Map(exercises.map((ex) => [ex.id, ex]));
  const first = new Map<string, { ex: ExerciseDefinition; answer: unknown }>();
  for (const a of [...attempts].sort((x, y) => new Date(x.createdAt).getTime() - new Date(y.createdAt).getTime())) {
    const ex = byId.get(a.exerciseId);
    if (!ex || new Date(a.createdAt).getTime() < start) continue;
    const baseId = ex.variantOf ?? ex.id;
    if (!first.has(baseId)) first.set(baseId, { ex, answer: a.answer });
  }

  const sums = new Map<Competence, { total: number; n: number }>();
  const assessed = new Set<Competence>();
  for (const ex of exercises.filter((e) => !e.variantOf)) {
    const competences = exerciseCompetences(ex);
    competences.forEach((c) => assessed.add(c));
    const attempt = first.get(ex.id);
    let score = 0;
    if (attempt) {
      const evaluation = safeEvaluate(attempt.ex, attempt.answer);
      if (!evaluation || evaluation.needsSelfCheck) continue;
      score = evaluation.score;
    } else if (needsAudio(ex)) {
      continue;
    }
    for (const c of competences) {
      const s = sums.get(c) ?? { total: 0, n: 0 };
      sums.set(c, { total: s.total + score, n: s.n + 1 });
    }
  }

  const scores: MissionResult["scores"] = {};
  for (const [c, s] of sums) scores[c] = Math.round((s.total / s.n) * 100) / 100;
  const values = Object.values(scores);
  return {
    scores,
    notMeasured: [...assessed].filter((c) => !sums.has(c)),
    passed: values.length > 0 && values.every((v) => v >= MISSION_PASS),
  };
}
