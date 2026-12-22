"use client";

import { useContentText, useI18n } from "@/components/i18n/i18n-provider";
import { useCallback } from "react";
import { AudioButton } from "@/components/learning/audio-button";
import { KeyHint } from "@/components/learning/key-hint";
import { TargetInput } from "@/components/learning/target-input";
import { hasDigit, useNumberKeys } from "@/components/learning/use-study-keys";
import { textLang } from "@/modules/exercises/text-lang";
import { AnswerMark, markOf, optionClass } from "./answer-mark";
import type { ExerciseViewProps } from "./types";

type TextType = "fill_blank" | "dictation" | "contextual_translation" | "sentence_production" | "conjugation";

const NO_OPTIONS: string[] = [];

/** Exercícios de resposta digitada (ou escolha de lacuna, quando há opções). */
export function TextExercise({ exercise, answer, onAnswer, onSubmit, disabled, evaluation }: ExerciseViewProps<TextType>) {
  const { t } = useI18n();
  const tx = useContentText();
  const text = answer && "text" in answer ? answer.text : "";
  const setText = useCallback((value: string) => onAnswer(value.trim() ? { text: value } : null), [onAnswer]);
  const lang = exercise.lang;
  const graded = Boolean(evaluation);
  const options = exercise.type === "fill_blank" ? (exercise.payload.options ?? NO_OPTIONS) : NO_OPTIONS;
  // Sem `correctAnswer`, a escolha do aluno é a certa.
  const right = evaluation ? (evaluation.correct ? text : evaluation.correctAnswer) : null;
  const keys = !hasDigit(options);
  useNumberKeys(disabled || !keys ? 0 : options.length, (i) => onAnswer({ text: options[i] }));

  return (
    <div className="flex flex-col gap-5">
      {exercise.type === "fill_blank" ? (
        <div className="flex flex-col gap-2">
          <p className="text-target-lg" lang={lang}>
            {exercise.payload.before}
            <span className={`mx-1 inline-block min-w-12 border-b-2 text-center ${graded && !evaluation?.correct ? "border-dashed border-miss text-miss" : "border-ai text-ai"}`}>{text || "＿"}</span>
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
            <p className="flex flex-wrap items-baseline gap-x-3 text-small text-ink-muted">
              {t.exercise.hints}
              {exercise.payload.hints.map((hint) => (
                <span key={hint} lang={textLang(hint, lang)} className="text-body-cjk">
                  {hint}
                </span>
              ))}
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

      {options.length ? (
        <div role="radiogroup" aria-label={t.exercise.options} className="flex flex-wrap items-start gap-3">
          {options.map((option, i) => {
            const chosen = text === option;
            const mark = markOf(graded, chosen, right === option);
            return (
              <span key={option} className="flex flex-col items-center gap-1">
                <button
                  type="button"
                  role="radio"
                  aria-checked={chosen}
                  disabled={disabled}
                  onClick={() => onAnswer({ text: option })}
                  lang={textLang(option, lang)}
                  className={`min-h-12 min-w-16 rounded-[var(--radius-control)] border px-5 text-target-lg ${optionClass(graded, chosen, mark)}`}
                >
                  {option}
                </button>
                {graded ? <AnswerMark mark={mark} /> : keys ? <KeyHint>{i + 1}</KeyHint> : null}
              </span>
            );
          })}
        </div>
      ) : graded ? null : (
        <TargetInput lang={lang} value={text} onChange={setText} onSubmit={onSubmit} disabled={disabled} label={t.exercise.yourAnswer} script={exercise.script} autoFocus />
      )}
    </div>
  );
}
