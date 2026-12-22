"use client";

import { useI18n, useInstructionLocale } from "@/components/i18n/i18n-provider";
import { useMemo, useState } from "react";
import { KeyHint } from "@/components/learning/key-hint";
import { hasDigit, useNumberKeys } from "@/components/learning/use-study-keys";
import { seededShuffle } from "@/modules/exercises/shuffle";
import { textLang } from "@/modules/exercises/text-lang";
import { AnswerMark, markOf, optionClass } from "./answer-mark";
import type { ExerciseViewProps } from "./types";

const LETTERS = "ABCDEFGHI";

/** Associar pares: escolha um item da esquerda e depois o da direita (ou use os números, nessa ordem). */
export function MatchPairsExercise({ exercise, answer, onAnswer, disabled, evaluation }: ExerciseViewProps<"match_pairs">) {
  const { t, format } = useI18n();
  const instruction = useInstructionLocale();
  const left = exercise.payload.left;
  const right = useMemo(() => seededShuffle(exercise.payload.right, exercise.id), [exercise.id, exercise.payload.right]);
  const pairs = answer && "pairs" in answer ? answer.pairs : {};
  const solution = evaluation?.solution && "pairs" in evaluation.solution ? evaluation.solution.pairs : null;
  const [activeLeft, setActiveLeft] = useState<string | null>(null);

  const choose = (rightId: string) => {
    if (!activeLeft) return;
    const next = Object.fromEntries(Object.entries(pairs).filter(([, r]) => r !== rightId));
    next[activeLeft] = rightId;
    onAnswer({ pairs: next });
    setActiveLeft(null);
  };
  const keys = !hasDigit([...left, ...right].map((item) => item.text));
  useNumberKeys(disabled || !keys ? 0 : activeLeft ? right.length : left.length, (i) => (activeLeft ? choose(right[i].id) : setActiveLeft(left[i].id)));

  // A letra liga os dois lados do par: vem da posição na coluna da esquerda e não muda com a ordem dos cliques.
  const letter = (leftId: string) => LETTERS[left.findIndex((l) => l.id === leftId)];
  const leftOf = (rightId: string) => Object.entries(pairs).find(([, r]) => r === rightId)?.[0];
  const itemLang = (item: { text: string; lang: string }) => (item.lang === "pt-BR" ? instruction : textLang(item.text, exercise.lang));

  const cell = "flex min-h-12 w-full items-center gap-2 rounded-[var(--radius-control)] border px-3 py-1.5 text-left";
  return (
    <div className="grid grid-cols-2 gap-3">
      <ul className="flex flex-col gap-2" aria-label={t.exercise.leftColumn}>
        {left.map((item, i) => {
          const mark = solution ? markOf(true, true, pairs[item.id] === solution[item.id]) : null;
          return (
            <li key={item.id}>
              <button
                type="button"
                disabled={disabled}
                aria-pressed={activeLeft === item.id}
                onClick={() => setActiveLeft(item.id)}
                className={`${cell} ${solution ? optionClass(true, true, mark) : optionClass(false, activeLeft === item.id, null)} ${!solution && pairs[item.id] ? "border-ai" : ""}`}
              >
                {pairs[item.id] ? <Letter>{letter(item.id)}</Letter> : disabled || activeLeft || !keys ? null : <KeyHint>{i + 1}</KeyHint>}
                <span className="flex min-w-0 flex-col">
                  <span lang={itemLang(item)} className="text-lg">{item.text}</span>
                  {solution && mark === "chosen-wrong" ? (
                    <span data-mark="right" className="text-small text-success">
                      {t.study.pairRight} <PairText item={right.find((r) => r.id === solution[item.id])} langOf={itemLang} />
                    </span>
                  ) : null}
                  {mark === "chosen-right" ? <AnswerMark mark={mark} /> : null}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <ul className="flex flex-col gap-2" aria-label={t.exercise.rightColumn}>
        {right.map((item, i) => {
          const l = leftOf(item.id);
          return (
            <li key={item.id}>
              <button
                type="button"
                disabled={disabled || !activeLeft}
                onClick={() => choose(item.id)}
                className={`${cell} bg-sheet ${l ? "border-ai" : "border-grid hover:border-ai"}`}
              >
                {l ? <Letter>{letter(l)}</Letter> : activeLeft && !disabled && keys ? <KeyHint>{i + 1}</KeyHint> : null}
                <span lang={itemLang(item)} className="min-w-0 text-lg">{item.text}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {solution ? null : (
        <p className="col-span-2 text-small text-ink-muted">{format(t.exercise.pairsCount, { done: Object.keys(pairs).length, total: left.length })}</p>
      )}
    </div>
  );
}

function Letter({ children }: { children: string }) {
  return <span className="grid size-6 shrink-0 place-items-center rounded-full border border-current text-small text-ai">{children}</span>;
}

type PairItem = { id: string; text: string; lang: string };

function PairText({ item, langOf }: { item: PairItem | undefined; langOf: (item: PairItem) => string | undefined }) {
  return item ? <span lang={langOf(item)} className="font-semibold">{item.text}</span> : null;
}
