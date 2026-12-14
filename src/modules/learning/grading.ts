import type { ExerciseType } from "@/modules/content/schema";

export type Grade = "again" | "hard" | "good" | "easy";

/**
 * Tempo esperado por tipo de exercício (ms). Valores iniciais, a calibrar com dados do Alpha
 * (docs/LEARNING_ENGINE.md §2). "Rápido" = menos da metade deste tempo.
 */
export const EXPECTED_MS: Record<ExerciseType, number> = {
  multiple_choice: 6_000,
  audio_to_text: 8_000,
  character_recognition: 4_000,
  fill_blank: 10_000,
  dictation: 15_000,
  contextual_translation: 25_000,
  sentence_production: 30_000,
  conjugation: 12_000,
  word_order: 15_000,
  match_pairs: 20_000,
  error_identification: 12_000,
  roleplay: 25_000,
  register_choice: 12_000,
};

export type AttemptForGrading = {
  type: ExerciseType;
  correct: boolean;
  hintsUsed: number;
  /** 1 = primeira tentativa nesta exibição do exercício. */
  attemptNumber: number;
  timeMs: number;
  confidence?: "sure" | "guess";
  /** Acerto declarado pelo próprio aluno (produção livre não reconhecida). */
  selfChecked?: boolean;
};

export function gradeAttempt(a: AttemptForGrading): Grade {
  if (!a.correct) return "again";
  if (a.selfChecked || a.hintsUsed > 0 || a.attemptNumber > 1 || a.confidence === "guess") return "hard";
  if (a.confidence === "sure" && a.timeMs < EXPECTED_MS[a.type] * 0.5) return "easy";
  return "good";
}
