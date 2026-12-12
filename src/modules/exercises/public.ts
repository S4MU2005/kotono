import type { ExerciseDefinition } from "@/modules/content/schema";

/** Versão do exercício que pode ir ao navegador: sem gabarito e sem alvos internos. */
export type PublicExercise = {
  [T in ExerciseDefinition as T["type"]]: Pick<T, "id" | "type" | "lang" | "prompt" | "payload">;
}[ExerciseDefinition["type"]];

export function publicExercise(ex: ExerciseDefinition): PublicExercise {
  const { id, type, lang, prompt, payload } = ex;
  return { id, type, lang, prompt, payload } as PublicExercise;
}
