import type { PublicExercise } from "@/modules/exercises/public";

export type ExerciseAnswer =
  | { optionId: string }
  | { text: string }
  | { order: string[] }
  | { pairs: Record<string, string> }
  | { index: number }
  | { choices: Record<string, string> };

export type ExerciseViewProps<T extends PublicExercise["type"] = PublicExercise["type"]> = {
  exercise: Extract<PublicExercise, { type: T }>;
  /** Resposta atual (null = ainda incompleta). */
  answer: ExerciseAnswer | null;
  onAnswer: (answer: ExerciseAnswer | null) => void;
  onSubmit: () => void;
  disabled: boolean;
};

/** Embaralha de forma estável (mesma ordem no servidor e no navegador). */
export function seededShuffle<T>(items: T[], seed: string): T[] {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    const j = h % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** A resposta já pode ser verificada? (pares todos ligados, todos os turnos escolhidos etc.) */
export function isAnswerComplete(exercise: PublicExercise, answer: ExerciseAnswer | null): boolean {
  if (!answer) return false;
  switch (exercise.type) {
    case "word_order":
      return "order" in answer && answer.order.length === exercise.payload.tokens.length;
    case "match_pairs":
      return "pairs" in answer && Object.keys(answer.pairs).length === exercise.payload.left.length;
    case "roleplay":
      return (
        "choices" in answer &&
        exercise.payload.turns.every((t, i) => t.speaker !== "learner" || Boolean(answer.choices[String(i)]))
      );
    default:
      return true;
  }
}
