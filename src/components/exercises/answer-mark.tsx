"use client";

import { Check, CornerDownRight } from "lucide-react";
import { useI18n } from "@/components/i18n/i18n-provider";

/** Como uma opção aparece depois da correção. */
export type Mark = "right" | "chosen-right" | "chosen-wrong" | null;

export function markOf(graded: boolean, chosen: boolean, right: boolean): Mark {
  if (!graded) return null;
  if (right) return chosen ? "chosen-right" : "right";
  return chosen ? "chosen-wrong" : null;
}

/** Borda e fundo de uma opção: escolhida, certa, ou apagada quando já não importa. */
export function optionClass(graded: boolean, chosen: boolean, mark: Mark): string {
  if (!graded) return chosen ? "border-ai bg-sheet ring-2 ring-ai" : "border-grid bg-sheet hover:border-ai";
  if (mark === "right" || mark === "chosen-right") return "border-success bg-sheet ring-2 ring-success";
  if (mark === "chosen-wrong") return "border-dashed border-miss bg-sheet";
  return "border-grid bg-transparent text-ink-muted";
}

/** Marca com ícone e texto: a cor nunca é o único sinal. */
export function AnswerMark({ mark, rightLabel, className = "" }: { mark: Mark; /** Texto da certa, quando "Resposta certa" enganaria. */ rightLabel?: string; className?: string }) {
  const { t } = useI18n();
  if (!mark) return null;
  const right = mark !== "chosen-wrong";
  const Icon = right ? Check : CornerDownRight;
  return (
    <span data-mark={mark} className={`inline-flex shrink-0 items-center gap-1 font-sans text-small font-semibold ${right ? "text-success" : "text-miss"} ${className}`}>
      <Icon aria-hidden className="size-4" strokeWidth={2.5} />
      <span>{mark === "right" ? (rightLabel ?? t.study.markRight) : mark === "chosen-right" ? t.study.markYoursRight : t.study.markYours}</span>
    </span>
  );
}
