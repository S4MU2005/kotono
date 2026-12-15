"use client";

import { useContentText, useI18n } from "@/components/i18n/i18n-provider";
import { useMemo } from "react";
import { seededShuffle } from "@/modules/exercises/shuffle";
import type { ExerciseViewProps } from "./types";

/** Montar a frase tocando nas palavras na ordem certa. */
export function WordOrderExercise({ exercise, answer, onAnswer, disabled }: ExerciseViewProps<"word_order">) {
  const { t } = useI18n();
  const tx = useContentText();
  const bank = useMemo(
    () => seededShuffle(exercise.payload.tokens.map((text, i) => ({ id: i, text })), exercise.id),
    [exercise.id, exercise.payload.tokens],
  );
  const chosenIds = useMemo<number[]>(() => {
    if (!answer || !("order" in answer)) return [];
    const used = new Set<number>();
    return answer.order.map((tok) => {
      const found = bank.find((b) => b.text === tok && !used.has(b.id));
      if (found) used.add(found.id);
      return found?.id ?? -1;
    });
  }, [answer, bank]);

  const update = (ids: number[]) =>
    onAnswer(ids.length ? { order: ids.map((id) => bank.find((b) => b.id === id)!.text) } : null);

  const sep = exercise.lang === "ja" ? "" : " ";
  return (
    <div className="flex flex-col gap-5">
      <p className="text-ink-muted">{tx(exercise.payload.translation)}</p>
      <div aria-label={t.exercise.yourSentence} className="flex min-h-14 flex-wrap items-center gap-2 border-b-2 border-grid pb-2" lang={exercise.lang}>
        {chosenIds.length === 0 ? <span className="text-small text-ink-muted">{t.exercise.tapWords}</span> : null}
        {chosenIds.map((id, pos) => (
          <button key={`${id}-${pos}`} type="button" disabled={disabled} onClick={() => update(chosenIds.filter((_, p) => p !== pos))}
            className="min-h-11 rounded-[var(--radius-control)] border border-ai bg-sheet px-3 text-target-lg">
            {bank.find((b) => b.id === id)?.text}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2" lang={exercise.lang}>
        {bank.map((b) => {
          const used = chosenIds.includes(b.id);
          return (
            <button key={b.id} type="button" disabled={disabled || used} onClick={() => update([...chosenIds, b.id])}
              className="min-h-11 rounded-[var(--radius-control)] border border-grid bg-sheet px-3 text-target-lg hover:border-ai disabled:opacity-30">
              {b.text}
            </button>
          );
        })}
      </div>
      <p className="sr-only" aria-live="polite">{chosenIds.map((id) => bank.find((b) => b.id === id)?.text).join(sep)}</p>
    </div>
  );
}
