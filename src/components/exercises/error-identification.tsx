"use client";

import { useContentText, useI18n } from "@/components/i18n/i18n-provider";
import { KeyHint } from "@/components/learning/key-hint";
import { hasDigit, useNumberKeys } from "@/components/learning/use-study-keys";
import { AnswerMark, markOf, optionClass } from "./answer-mark";
import type { ExerciseViewProps } from "./types";

export function ErrorIdentificationExercise({ exercise, answer, onAnswer, disabled, evaluation }: ExerciseViewProps<"error_identification">) {
  const { t } = useI18n();
  const tx = useContentText();
  const selected = answer && "index" in answer ? answer.index : null;
  const graded = Boolean(evaluation);
  const wrong = evaluation?.solution && "index" in evaluation.solution ? evaluation.solution.index : null;
  const segments = exercise.payload.segments;
  const keys = !hasDigit(segments);
  useNumberKeys(disabled || !keys ? 0 : segments.length, (i) => onAnswer({ index: i }));

  return (
    <div className="flex flex-col gap-4">
      <p className="text-ink-muted">{tx(exercise.payload.translation)}</p>
      <div className="flex flex-wrap items-start gap-2" role="radiogroup" aria-label={t.exercise.segments}>
        {segments.map((segment, i) => {
          const chosen = selected === i;
          const mark = markOf(graded, chosen, wrong === i);
          return (
            <span key={i} className="flex flex-col items-center gap-1">
              <button
                type="button"
                role="radio"
                aria-checked={chosen}
                disabled={disabled}
                onClick={() => onAnswer({ index: i })}
                lang={exercise.lang}
                className={`min-h-12 rounded-[var(--radius-control)] border px-4 text-target-lg ${optionClass(graded, chosen, mark)}`}
              >
                {segment}
              </button>
              {graded ? <AnswerMark mark={mark} rightLabel={t.study.markError} /> : keys ? <KeyHint>{i + 1}</KeyHint> : null}
            </span>
          );
        })}
      </div>
    </div>
  );
}
