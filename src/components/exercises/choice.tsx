"use client";

import { useContentText, useI18n, useInstructionLocale } from "@/components/i18n/i18n-provider";
import { useEffect } from "react";
import { AudioButton } from "@/components/learning/audio-button";
import { CharacterStage } from "@/components/learning/character-stage";
import type { ExerciseViewProps } from "./types";

type ChoiceType = "multiple_choice" | "audio_to_text" | "character_recognition" | "register_choice";

/** Múltipla escolha, escolha por áudio, reconhecimento de caractere e registro. Teclas 1–9 escolhem. */
export function ChoiceExercise({ exercise, answer, onAnswer, disabled }: ExerciseViewProps<ChoiceType>) {
  const { t } = useI18n();
  const tx = useContentText();
  const instruction = useInstructionLocale();
  const options = exercise.payload.options;
  const selected = answer && "optionId" in answer ? answer.optionId : null;
  const optionLang = exercise.type === "multiple_choice" && exercise.payload.questionLang !== "pt-BR" ? undefined : exercise.type === "character_recognition" ? undefined : exercise.lang;

  useEffect(() => {
    if (disabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      const n = Number(e.key);
      if (n >= 1 && n <= options.length) onAnswer({ optionId: options[n - 1].id });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [disabled, options, onAnswer]);

  return (
    <div className="flex flex-col gap-6">
      {exercise.type === "character_recognition" ? (
        <CharacterStage text={exercise.payload.char} lang={exercise.lang} />
      ) : null}
      {exercise.type === "register_choice" ? (
        <dl className="paper-card grid gap-x-4 gap-y-1 rounded-[var(--radius-panel)] border-l-4 border-review p-4 sm:grid-cols-[auto_1fr]">
          <dt className="text-small text-ink-muted">{t.exercise.register.speaker}</dt>
          <dd>{tx(exercise.payload.speaker)}</dd>
          <dt className="text-small text-ink-muted">{t.exercise.register.listener}</dt>
          <dd>{tx(exercise.payload.listener)}</dd>
          <dt className="text-small text-ink-muted">{t.exercise.register.situation}</dt>
          <dd>{tx(exercise.payload.situation)}</dd>
        </dl>
      ) : null}
      {exercise.type === "multiple_choice" ? (
        <p className="text-target-lg" lang={exercise.payload.questionLang === "pt-BR" ? instruction : exercise.lang}>
          {exercise.payload.question}
        </p>
      ) : null}
      {exercise.type === "audio_to_text" ? <AudioButton text={exercise.payload.audioText} src={exercise.payload.audioSrc} lang={exercise.lang} showSlow /> : null}
      <div role="radiogroup" aria-label={t.exercise.options} className="grid gap-3 sm:grid-cols-2">
        {options.map((option, i) => {
          const isSelected = selected === option.id;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={disabled}
              onClick={() => onAnswer({ optionId: option.id })}
              className={`flex min-h-14 items-center gap-3 rounded-[var(--radius-control)] border px-4 py-3 text-left text-lg transition-colors ${
                isSelected ? "border-ai bg-sheet ring-2 ring-ai" : "border-grid bg-sheet hover:border-ai"
              }`}
            >
              <span aria-hidden className="text-small text-ink-muted">{i + 1}</span>
              <span lang={optionLang}>{option.text}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
