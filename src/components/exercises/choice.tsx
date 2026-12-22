"use client";

import { useContentText, useI18n, useInstructionLocale } from "@/components/i18n/i18n-provider";
import { AudioButton } from "@/components/learning/audio-button";
import { CharacterStage } from "@/components/learning/character-stage";
import { KeyHint } from "@/components/learning/key-hint";
import { hasDigit, useNumberKeys } from "@/components/learning/use-study-keys";
import { textLang } from "@/modules/exercises/text-lang";
import { AnswerMark, markOf, optionClass } from "./answer-mark";
import type { ExerciseViewProps } from "./types";

type ChoiceType = "multiple_choice" | "audio_to_text" | "character_recognition" | "register_choice";

/** Múltipla escolha, escolha por áudio, reconhecimento de caractere e registro. Teclas 1–9 escolhem. */
export function ChoiceExercise({ exercise, answer, onAnswer, disabled, evaluation }: ExerciseViewProps<ChoiceType>) {
  const { t } = useI18n();
  const tx = useContentText();
  const instruction = useInstructionLocale();
  const options = exercise.payload.options;
  const selected = answer && "optionId" in answer ? answer.optionId : null;
  const graded = Boolean(evaluation);
  const right = evaluation?.solution && "optionId" in evaluation.solution ? evaluation.solution.optionId : null;
  // Opções curtas (ka, き) ficam lado a lado também no celular.
  const short = options.every((o) => o.text.length <= 8);

  const keys = !hasDigit(options.map((o) => o.text));
  useNumberKeys(disabled || !keys ? 0 : options.length, (i) => onAnswer({ optionId: options[i].id }));

  return (
    <div className={`flex flex-col ${graded ? "gap-4" : "gap-6"}`}>
      {exercise.type === "character_recognition" ? (
        <CharacterStage text={exercise.payload.char} lang={exercise.lang} size={graded ? "sm" : "md"} />
      ) : null}
      {exercise.type === "register_choice" ? (
        <dl className={`grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 border-l-4 border-accent pl-4 ${graded ? "text-small" : ""}`}>
          <dt className="text-small leading-6 text-ink-muted">{t.exercise.register.speaker}</dt>
          <dd>{tx(exercise.payload.speaker)}</dd>
          <dt className="text-small leading-6 text-ink-muted">{t.exercise.register.listener}</dt>
          <dd>{tx(exercise.payload.listener)}</dd>
          <dt className="text-small leading-6 text-ink-muted">{t.exercise.register.situation}</dt>
          <dd>{tx(exercise.payload.situation)}</dd>
        </dl>
      ) : null}
      {exercise.type === "multiple_choice" ? (
        <p className={graded ? "text-h2" : "text-target-lg"} lang={exercise.payload.questionLang === "pt-BR" ? instruction : exercise.lang}>
          {exercise.payload.question}
        </p>
      ) : null}
      {exercise.type === "audio_to_text" ? <AudioButton text={exercise.payload.audioText} src={exercise.payload.audioSrc} lang={exercise.lang} showSlow /> : null}
      <div role="radiogroup" aria-label={t.exercise.options} className={`grid ${graded ? "gap-2" : "gap-3"} ${short ? "grid-cols-2" : "sm:grid-cols-2"}`}>
        {options.map((option, i) => {
          const chosen = selected === option.id;
          const mark = markOf(graded, chosen, right === option.id);
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={chosen}
              disabled={disabled}
              onClick={() => onAnswer({ optionId: option.id })}
              className={`flex items-center gap-3 rounded-[var(--radius-control)] border px-4 text-left text-lg transition-colors ${graded ? "min-h-12 py-2" : "min-h-14 py-3"} ${optionClass(graded, chosen, mark)}`}
            >
              {graded || !keys ? null : <KeyHint>{i + 1}</KeyHint>}
              <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3">
                <span lang={textLang(option.text, exercise.lang)} className="break-keep [overflow-wrap:anywhere]">{option.text}</span>
                <AnswerMark mark={mark} />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
