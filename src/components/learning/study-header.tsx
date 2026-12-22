"use client";

import { X } from "lucide-react";
import type { ReactNode } from "react";
import { LocalLink as Link } from "@/components/nav/local-link";
import { StudyMenu } from "./study-menu";

type Props = {
  lang: "ja" | "ko";
  exitHref: string;
  exitLabel: string;
  progressLabel: string;
  /** Passo atual, a partir de 0. */
  index: number;
  total: number;
  showRomanization?: boolean;
  /** Abertura (primeiro passo): faixa na cor do idioma. Sem isto, só a barra fina de progresso. */
  children?: ReactNode;
};

/** Cabeçalho da aula e da revisão: apresenta no primeiro passo e depois sai do caminho. */
export function StudyHeader({ lang, exitHref, exitLabel, progressLabel, index, total, showRomanization, children }: Props) {
  const hero = Boolean(children);
  const value = Math.min(index, total);
  return (
    <header className={hero ? "bg-accent text-on-accent" : "text-ink"}>
      <div className={`mx-auto flex w-full max-w-2xl flex-col gap-3 px-5 ${hero ? "pt-2 pb-7" : "pt-2"}`}>
        <div className="flex items-center gap-2 text-small">
          <Link href={exitHref} aria-label={exitLabel} className="-ml-3 grid size-11 shrink-0 place-items-center rounded-[var(--radius-control)] hover:bg-current/10 focus-visible:outline-current">
            <X aria-hidden className="size-5" />
          </Link>
          {total === 0 ? <span className="flex-1" /> : <div
            role="progressbar"
            aria-label={progressLabel}
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={value}
            className={`h-2 flex-1 overflow-hidden rounded-full ${hero ? "bg-current/20" : "bg-grid"}`}
          >
            <div
              className={`h-full rounded-full transition-[width] duration-500 ${hero ? (lang === "ja" ? "bg-paper" : "bg-ink") : "bg-accent"}`}
              style={{ width: `${(value / total) * 100}%` }}
            />
          </div>}
          {total > 0 ? (
            <span className="min-w-10 text-right tabular-nums">
              {Math.min(index + 1, total)}/{total}
            </span>
          ) : null}
          <div className="-mr-3">
            <StudyMenu showRomanization={showRomanization} />
          </div>
        </div>
        {children}
      </div>
    </header>
  );
}
