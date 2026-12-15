"use client";

import { useI18n, useInstructionLocale } from "@/components/i18n/i18n-provider";
import { useMemo, useState } from "react";
import { seededShuffle } from "@/modules/exercises/shuffle";
import type { ExerciseViewProps } from "./types";

/** Associar pares: escolha um item da esquerda e depois o da direita. */
export function MatchPairsExercise({ exercise, answer, onAnswer, disabled }: ExerciseViewProps<"match_pairs">) {
  const { t, format } = useI18n();
  const instruction = useInstructionLocale();
  const right = useMemo(() => seededShuffle(exercise.payload.right, exercise.id), [exercise.id, exercise.payload.right]);
  const pairs = answer && "pairs" in answer ? answer.pairs : {};
  const [activeLeft, setActiveLeft] = useState<string | null>(null);

  const choose = (rightId: string) => {
    if (!activeLeft) return;
    const next = Object.fromEntries(Object.entries(pairs).filter(([, r]) => r !== rightId));
    next[activeLeft] = rightId;
    onAnswer({ pairs: next });
    setActiveLeft(null);
  };
  const pairIndex = (leftId: string) => Object.keys(pairs).indexOf(leftId) + 1;
  const leftOf = (rightId: string) => Object.entries(pairs).find(([, r]) => r === rightId)?.[0];

  const cell = "flex min-h-12 w-full items-center justify-between gap-2 rounded-[var(--radius-control)] border px-4 text-left";
  return (
    <div className="grid grid-cols-2 gap-3">
      <ul className="flex flex-col gap-2" aria-label={t.exercise.leftColumn}>
        {exercise.payload.left.map((item) => (
          <li key={item.id}>
            <button type="button" disabled={disabled} aria-pressed={activeLeft === item.id} onClick={() => setActiveLeft(item.id)}
              className={`${cell} bg-sheet ${activeLeft === item.id ? "border-ai ring-2 ring-ai" : pairs[item.id] ? "border-ai" : "border-grid hover:border-ai"}`}>
              <span lang={item.lang === "pt-BR" ? instruction : item.lang} className="text-lg">{item.text}</span>
              {pairs[item.id] ? <span className="text-small text-ai">{pairIndex(item.id)}</span> : null}
            </button>
          </li>
        ))}
      </ul>
      <ul className="flex flex-col gap-2" aria-label={t.exercise.rightColumn}>
        {right.map((item) => {
          const l = leftOf(item.id);
          return (
            <li key={item.id}>
              <button type="button" disabled={disabled || !activeLeft} onClick={() => choose(item.id)}
                className={`${cell} bg-sheet ${l ? "border-ai" : "border-grid hover:border-ai"} disabled:opacity-70`}>
                <span lang={item.lang === "pt-BR" ? instruction : item.lang} className="text-lg">{item.text}</span>
                {l ? <span className="text-small text-ai">{pairIndex(l)}</span> : null}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="col-span-2 text-small text-ink-muted">
        {format(t.exercise.pairsCount, { done: Object.keys(pairs).length, total: exercise.payload.left.length })}
      </p>
    </div>
  );
}
