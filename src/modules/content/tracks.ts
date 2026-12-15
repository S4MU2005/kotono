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

/** O exercício acontece numa cena? Só nesses faz sentido trocar o contexto conforme a trilha. */
export function hasSituation(ex: ExerciseDefinition): boolean {
  return ["contextual_translation", "sentence_production", "roleplay", "register_choice"].includes(ex.type);
}
