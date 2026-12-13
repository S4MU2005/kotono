"use client";

import { useContentText, useI18n } from "@/components/i18n/i18n-provider";
import type { ExerciseViewProps } from "./types";

export function ErrorIdentificationExercise({ exercise, answer, onAnswer, disabled }: ExerciseViewProps<"error_identification">) {
  const { t } = useI18n();
  const tx = useContentText();
  const selected = answer && "index" in answer ? answer.index : null;
  return (
    <div className="flex flex-col gap-4">
      <p className="text-ink-muted">{tx(exercise.payload.translation)}</p>
      <div className="flex flex-wrap gap-2" lang={exercise.lang} role="radiogroup" aria-label={t.exercise.segments}>
        {exercise.payload.segments.map((segment, i) => (
          <button key={i} type="button" role="radio" aria-checked={selected === i} disabled={disabled} onClick={() => onAnswer({ index: i })}
            className={`min-h-12 rounded-[var(--radius-control)] border bg-sheet px-4 text-target-lg ${selected === i ? "border-ai ring-2 ring-ai" : "border-grid hover:border-ai"}`}>
            {segment}
          </button>
        ))}
      </div>
    </div>
  );
}
