"use client";

import type { Comparison, DiffPart } from "@/modules/exercises/answer-diff";
import { textLang } from "@/modules/exercises/text-lang";
import { useI18n } from "@/components/i18n/i18n-provider";

type Lang = "ja" | "ko";

function Parts({ parts, lang, kind, marked }: { parts: DiffPart[]; lang: Lang; kind: "given" | "expected"; marked: boolean }) {
  const text = parts.map((p) => p.text).join("");
  return (
    <span lang={textLang(text, lang)}>
      {parts.map((p, i) =>
        marked && p.differs ? (
          <mark
            key={i}
            className={`rounded-[3px] bg-transparent px-0.5 underline underline-offset-[6px] ${
              kind === "given" ? "text-miss decoration-miss decoration-dashed decoration-2" : "font-bold text-success decoration-success decoration-[3px]"
            }`}
          >
            {p.text}
          </mark>
        ) : (
          <span key={i}>{p.text}</span>
        ),
      )}
    </span>
  );
}

/** A resposta digitada e a certa, uma sobre a outra, com o que mudou sublinhado. */
export function AnswerComparison({ comparison, lang, undecided = false }: { comparison: Comparison; lang: Lang; /** Ainda não se sabe se está errada: o aluno vai comparar. */ undecided?: boolean }) {
  const { t } = useI18n();
  const on = !undecided && comparison.marked;
  const tone = (color: string) => `text-h2 break-keep [overflow-wrap:anywhere] ${undecided || on ? "" : color}`;
  return (
    <dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-4 gap-y-0.5">
      <dt className="text-small text-ink-muted">{t.study.yours}</dt>
      <dd data-mark="chosen-wrong" className={tone("text-miss")}>
        <Parts parts={comparison.given} lang={lang} kind="given" marked={on} />
      </dd>
      <dt className="text-small text-ink-muted">{undecided ? t.study.modelLabel : t.study.right}</dt>
      <dd data-mark="right" className={tone("text-success")}>
        <Parts parts={comparison.expected} lang={lang} kind="expected" marked={on} />
      </dd>
    </dl>
  );
}
