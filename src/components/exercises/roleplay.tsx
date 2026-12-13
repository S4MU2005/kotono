"use client";

import { useContentText, useI18n } from "@/components/i18n/i18n-provider";
import { AudioButton } from "@/components/learning/audio-button";
import type { ExerciseViewProps } from "./types";

/** Roleplay roteirizado: o aluno escolhe a fala em cada turno. */
export function RoleplayExercise({ exercise, answer, onAnswer, disabled }: ExerciseViewProps<"roleplay">) {
  const { t } = useI18n();
  const tx = useContentText();
  const choices = answer && "choices" in answer ? answer.choices : {};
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

  return (
    <div className="flex flex-col gap-4">
      <p className="text-ink-muted">{tx(exercise.payload.scenario)}</p>
      <ol className="flex flex-col gap-3">
        {turns.slice(0, visible).map((turn, i) =>
          turn.speaker === "npc" ? (
            <li key={i} className="flex max-w-[85%] flex-col gap-1 rounded-[var(--radius-panel)] bg-sheet p-4">
              <span className="text-small text-ink-muted" lang={exercise.lang}>{turn.name}</span>
              <span className="text-target-lg" lang={exercise.lang}>{turn.text}</span>
              <span className="text-small text-ink-muted">{tx(turn.translation)}</span>
              <AudioButton text={turn.text} lang={exercise.lang} />
            </li>
          ) : (
            <li key={i} className="flex flex-col items-end gap-2" role="radiogroup" aria-label={t.exercise.yourLine}>
              {turn.options.map((option) => {
                const isChosen = choices[String(i)] === option.id;
                return (
                  <button key={option.id} type="button" role="radio" aria-checked={isChosen} disabled={disabled} onClick={() => choose(i, option.id)}
                    lang={exercise.lang}
                    className={`max-w-[85%] rounded-[var(--radius-panel)] border px-4 py-3 text-left text-lg ${isChosen ? "border-ai bg-ai text-on-ai" : "border-grid bg-sheet hover:border-ai"}`}>
                    {option.text}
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
