import type { ExerciseDefinition, Lesson, Track } from "./schema";

/** Trilha a partir do objetivo do onboarding. Sem objetivo: cultura (motivo nº 1 na pesquisa de mercado). */
export function trackFromGoal(goal: string | null | undefined): Track {
  switch (goal) {
    case "travel":
    case "live":
      return "travel";
    case "study_work":
    case "exam":
      return "study";
    default:
      return "culture";
  }
}

/** Exercício a mostrar no lugar de `exerciseId` para a trilha: a variante, se existir; senão, o próprio. */
export function resolveExerciseId(lesson: Lesson, exerciseId: string, track: Track): string {
  const variant = lesson.exercises.find((ex) => ex.variantOf === exerciseId && ex.track === track);
  return variant?.id ?? exerciseId;
}

/**
 * O exercício usa a língua com sentido, e não só o som ou a forma? Só nesses uma cena muda algo.
 * É a definição medida no plano da fase 5 (29 exercícios na unidade 1 de japonês e 26 na de coreano).
 */
export function hasSituation(ex: ExerciseDefinition): boolean {
  return !["character_recognition", "audio_to_text", "match_pairs", "dictation", "conjugation"].includes(ex.type);
}
