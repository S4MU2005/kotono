"use client";

import { Check } from "lucide-react";
import { useId, useRef, useState, type ReactNode } from "react";
import { useI18n } from "@/components/i18n/i18n-provider";
import { AudioButton } from "@/components/learning/audio-button";
import { Stamp } from "@/components/learning/stamp";
import { gradeDemo } from "@/server/actions/demo";
import type { DemoResult, DemoView } from "@/server/content/demo";
import { MixedText } from "./mixed-text";

type Props = {
  exercise: DemoView;
  /** Apoio para quem nunca viu o idioma, entre a situação e as opções. */
  help?: ReactNode;
  /** Aparece depois de acertar. */
  afterRight?: ReactNode;
};

/** Exercício real respondido na página: um toque responde, o servidor corrige e dá para comparar as opções. */
export function DemoExercise({ exercise, help, afterRight }: Props) {
  const { t, locale } = useI18n();
  const promptId = useId();
  const [picked, setPicked] = useState<string | null>(null);
  const [result, setResult] = useState<DemoResult | null>(null);
  const [status, setStatus] = useState<"idle" | "checking" | "failed">("idle");
  const latest = useRef(0);
  const { lang, gap, options } = exercise;

  async function answer(optionId: string) {
    const call = ++latest.current;
    setPicked(optionId);
    setResult(null);
    setStatus("checking");
    const response = await gradeDemo({ exerciseId: exercise.id, optionId, locale }).catch(() => ({ ok: false as const }));
    // Uma resposta atrasada não pode corrigir a opção errada.
    if (call !== latest.current) return;
    if (response.ok) setResult(response.data);
    else setPicked(null);
    setStatus(response.ok ? "idle" : "failed");
  }

  const pickedText = options.find((o) => o.id === picked)?.text ?? null;
  const sentence = pickedText && (gap ? `${gap.before}${pickedText}${gap.after}` : pickedText);

  return (
    <div className="relative flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <p id={promptId}><MixedText text={exercise.prompt} /></p>
        {exercise.meaning ? <p className="text-h2 font-semibold">{exercise.meaning}</p> : null}
      </div>
      {help}
      {gap ? (
        <p lang={lang} className="break-keep text-target-lg">
          {gap.before}
          <span className="mx-1 inline-block min-w-12 border-b-2 border-ink text-center">
            {pickedText ?? <span lang={locale} className="sr-only">{t.landing.demo.blank}</span>}
            {pickedText ? null : <span aria-hidden>&nbsp;</span>}
          </span>
          {gap.after}
        </p>
      ) : null}
      <div role="group" aria-label={t.landing.demo.options} aria-describedby={promptId} className={gap ? "flex flex-wrap gap-2" : "grid gap-2"}>
        {options.map((option) => {
          const isPicked = picked === option.id;
          const right = isPicked && result?.correct;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={isPicked}
              onClick={() => answer(option.id)}
              className={`flex min-h-12 items-center justify-between gap-3 rounded-[var(--radius-control)] border-2 bg-sheet px-4 py-1.5 text-left text-xl transition-colors ${
                right ? "border-success" : isPicked ? "border-miss" : "border-ink-muted/40 hover:border-ai"
              } ${gap ? "min-w-16 justify-center" : ""}`}
            >
              <span lang={lang} className="break-keep">{option.text}</span>
              {right ? <Check aria-hidden className="size-5 shrink-0 text-success" /> : null}
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {status === "checking" ? <p className="text-ink-muted">{t.landing.demo.checking}</p> : null}
        {status === "failed" ? <p>{t.landing.demo.failed}</p> : null}
        {result ? (
          <div className="animate-sheet flex flex-col gap-2 border-t border-grid pt-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-1">
                <p className={`text-lg font-bold ${result.correct ? "text-success" : "text-miss"}`}>{result.correct ? t.exercise.great : t.exercise.notYet}</p>
                <p className="max-w-prose"><MixedText text={result.explanation} /></p>
                {result.correctAnswer ? (
                  <p>
                    {t.landing.demo.answer} <strong lang={lang} className="font-semibold">{result.correctAnswer}</strong>
                  </p>
                ) : null}
              </div>
              {result.correct ? <Stamp lang={lang} size={64} className="shrink-0" /> : null}
            </div>
            {result.correct && sentence ? <div className="empty:hidden"><AudioButton text={sentence} lang={lang} /></div> : null}
            {result.correct ? afterRight : <p className="text-ink-muted">{t.landing.demo.tryOther}</p>}
          </div>
        ) : null}
      </div>
    </div>
  );
}
