"use client";

import { useContentText, useI18n } from "@/components/i18n/i18n-provider";
import { useCallback } from "react";
import { AudioButton } from "@/components/learning/audio-button";
import { TargetInput } from "@/components/learning/target-input";
import type { ExerciseViewProps } from "./types";

type TextType = "fill_blank" | "dictation" | "contextual_translation" | "sentence_production" | "conjugation";

/** Exercícios de resposta digitada (ou escolha de lacuna, quando há opções). */
export function TextExercise({ exercise, answer, onAnswer, onSubmit, disabled }: ExerciseViewProps<TextType>) {
  const { t } = useI18n();
  const tx = useContentText();
  const text = answer && "text" in answer ? answer.text : "";
  const setText = useCallback((value: string) => onAnswer(value.trim() ? { text: value } : null), [onAnswer]);
  const lang = exercise.lang;

  return (
    <div className="flex flex-col gap-5">
      {exercise.type === "fill_blank" ? (
        <div className="flex flex-col gap-2">
          <p className="text-target-lg" lang={lang}>
            {exercise.payload.before}
            <span className="mx-1 inline-block min-w-12 border-b-2 border-ai text-center text-ai">{text || "＿"}</span>
            {exercise.payload.after}
          </p>
          {exercise.payload.translation ? <p className="text-ink-muted">{tx(exercise.payload.translation)}</p> : null}
        </div>
      ) : null}
      {exercise.type === "dictation" ? <AudioButton text={exercise.payload.audioText} src={exercise.payload.audioSrc} lang={lang} showSlow /> : null}
      {exercise.type === "contextual_translation" ? (
        <div className="flex flex-col gap-1">
          <p className="text-ink-muted">{tx(exercise.payload.situation)}</p>
          <p className="text-h2">“{tx(exercise.payload.source)}”</p>
        </div>
      ) : null}
      {exercise.type === "sentence_production" ? (
        <div className="flex flex-col gap-2">
          <p className="text-h2">{tx(exercise.payload.task)}</p>
          {exercise.payload.hints?.length ? (
            <p className="text-small text-ink-muted">
              {t.exercise.hints}<span lang={lang}>{exercise.payload.hints.join(" · ")}</span>
            </p>
          ) : null}
        </div>
      ) : null}
      {exercise.type === "conjugation" ? (
        <div className="flex flex-col gap-1">
          <p className="text-target-lg" lang={lang}>{exercise.payload.base}</p>
          <p className="text-ink-muted">→ {tx(exercise.payload.form)}</p>
        </div>
      ) : null}

      {exercise.type === "fill_blank" && exercise.payload.options?.length ? (
        <div role="radiogroup" aria-label={t.exercise.options} className="flex flex-wrap gap-3">
          {exercise.payload.options.map((option) => (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={text === option}
              disabled={disabled}
              onClick={() => onAnswer({ text: option })}
              lang={lang}
              className={`min-h-12 min-w-16 rounded-[var(--radius-control)] border px-5 text-target-lg ${
                text === option ? "border-ai ring-2 ring-ai" : "border-grid hover:border-ai"
              } bg-sheet`}
            >
              {option}
            </button>
          ))}
        </div>
      ) : (
        <TargetInput lang={lang} value={text} onChange={setText} onSubmit={onSubmit} disabled={disabled} label={t.exercise.yourAnswer} script={exercise.script} />
      )}
    </div>
  );
}
