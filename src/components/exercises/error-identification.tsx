"use client";

import type { ExerciseViewProps } from "./types";

export function ErrorIdentificationExercise({ exercise, answer, onAnswer, disabled }: ExerciseViewProps<"error_identification">) {
  const selected = answer && "index" in answer ? answer.index : null;
  return (
    <div className="flex flex-col gap-4">
      <p className="text-ink-muted">{exercise.payload.translation["pt-BR"]}</p>
      <div className="flex flex-wrap gap-2" lang={exercise.lang} role="radiogroup" aria-label="Trechos da frase">
        {exercise.payload.segments.map((segment, i) => (
          <button key={i} type="button" role="radio" aria-checked={selected === i} disabled={disabled} onClick={() => onAnswer({ index: i })}
            className={`min-h-12 rounded-[var(--radius-control)] border bg-sheet px-4 text-target-lg ${selected === i ? "border-shu ring-2 ring-shu" : "border-grid hover:border-ai"}`}>
            {segment}
          </button>
        ))}
      </div>
    </div>
  );
}
