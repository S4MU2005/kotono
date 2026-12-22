"use client";

import { useContentText, useI18n } from "@/components/i18n/i18n-provider";
import { AudioButton } from "@/components/learning/audio-button";
import { KeyHint } from "@/components/learning/key-hint";
import { hasDigit, useNumberKeys } from "@/components/learning/use-study-keys";
import { textLang } from "@/modules/exercises/text-lang";
import { AnswerMark, markOf, optionClass } from "./answer-mark";
import type { ExerciseViewProps } from "./types";

/** Roleplay roteirizado: o aluno escolhe a fala em cada turno. */
export function RoleplayExercise({ exercise, answer, onAnswer, disabled, evaluation }: ExerciseViewProps<"roleplay">) {
  const { t } = useI18n();
  const tx = useContentText();
  const choices = answer && "choices" in answer ? answer.choices : {};
  const solution = evaluation?.solution && "choices" in evaluation.solution ? evaluation.solution.choices : null;
  const turns = exercise.payload.turns;
  // Mostra os turnos até o primeiro turno do aluno ainda sem resposta.
  const firstOpen = turns.findIndex((t, i) => t.speaker === "learner" && !choices[String(i)]);
  const visible = firstOpen === -1 ? turns.length : firstOpen + 1;
  const learnerTurns = turns.map((t, i) => (t.speaker === "learner" ? String(i) : null)).filter(Boolean) as string[];

  const choose = (turn: number, optionId: string) => {
    const next = { ...choices, [String(turn)]: optionId };
    // Mudar uma escolha apaga as seguintes, para manter a conversa coerente.
    for (const key of learnerTurns) if (Number(key) > turn) delete next[key];
    onAnswer({ choices: next });
  };

  const openTurn = firstOpen === -1 ? null : turns[firstOpen];
  const openOptions = openTurn?.speaker === "learner" ? openTurn.options : [];
  const keys = !hasDigit(openOptions.map((o) => o.text));
  useNumberKeys(disabled || !keys ? 0 : openOptions.length, (i) => choose(firstOpen, openOptions[i].id));

  return (
    <div className="flex flex-col gap-4">
      {solution ? null : <p className="text-ink-muted">{tx(exercise.payload.scenario)}</p>}
      <ol className={`flex flex-col ${solution ? "gap-2" : "gap-4"}`}>
        {turns.slice(0, visible).map((turn, i) =>
          turn.speaker === "npc" ? (
            <li key={i} className="flex max-w-[85%] items-start justify-between gap-3 self-start rounded-[var(--radius-panel)] rounded-tl-none border border-grid bg-sheet px-4 py-2">
              <span className="flex flex-col break-keep [overflow-wrap:anywhere]">
                <span className="text-small text-ink-muted" lang={textLang(turn.name, exercise.lang)}>{turn.name}</span>
                <span className={solution ? "text-lg" : "text-target-lg"} lang={exercise.lang}>{turn.text}</span>
                {solution ? null : <span className="text-small text-ink-muted">{tx(turn.translation)}</span>}
              </span>
              {solution ? null : <AudioButton text={turn.text} lang={exercise.lang} compact />}
            </li>
          ) : (
            <li key={i} className="flex flex-col items-end gap-2" role="radiogroup" aria-label={t.exercise.yourLine}>
              {turn.options.map((option, n) => {
                const chosen = choices[String(i)] === option.id;
                const mark = markOf(Boolean(solution), chosen, solution?.[String(i)] === option.id);
                // Depois da correção, só o que o aluno disse e o que cabia dizer.
                if (solution && !mark) return null;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={chosen}
                    disabled={disabled}
                    onClick={() => choose(i, option.id)}
                    className={`flex max-w-[85%] flex-wrap items-center gap-x-3 rounded-[var(--radius-panel)] rounded-tr-none border px-4 text-left text-lg ${solution ? "py-1" : "min-h-11 py-2.5"} ${optionClass(Boolean(solution), chosen, mark)}`}
                  >
                    {i === firstOpen && !disabled && keys ? <KeyHint>{n + 1}</KeyHint> : null}
                    <span lang={textLang(option.text, exercise.lang)} className="break-keep [overflow-wrap:anywhere]">{option.text}</span>
                    <AnswerMark mark={mark} />
                  </button>
                );
              })}
            </li>
          ),
        )}
      </ol>
    </div>
  );
}
