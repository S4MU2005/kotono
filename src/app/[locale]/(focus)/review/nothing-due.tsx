"use client";

import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { When } from "@/components/dashboard/when";
import { useI18n } from "@/components/i18n/i18n-provider";
import { MixedText } from "@/components/learning/mixed-text";
import { LocalLink as Link } from "@/components/nav/local-link";

/** O que dá para estudar agora, calculado no servidor. O que não existe não aparece. */
export type NextSteps = {
  /** Exercícios prontos no treino dos pontos fracos (0 = nada a treinar). */
  practiceCount: number;
  lesson: { id: string; title: string; started: boolean } | null;
  /** Já abriu alguma aula, então as anotações têm conteúdo. */
  hasNotes: boolean;
};

type Props = { lang: "ja" | "ko"; nextDueAt: string | null; practice: boolean; dueTotal: number; next: NextSteps };

function Step({ href, title, children }: { href: string; title: string; children: ReactNode }) {
  return (
    <li>
      <Link href={href} className="group flex min-h-16 items-center justify-between gap-4 py-4">
        <span className="flex flex-col gap-0.5">
          <span className="text-lg font-semibold group-hover:underline group-hover:underline-offset-4">{title}</span>
          <span className="text-ink-muted">{children}</span>
        </span>
        <ChevronRight aria-hidden className="size-5 shrink-0 text-ink-muted" />
      </Link>
    </li>
  );
}

/** Revisão sem nada pendente: diz quando volta e oferece o que mais ajuda agora. */
export function NothingDue({ lang, nextDueAt, practice, dueTotal, next }: Props) {
  const { t, format } = useI18n();
  return (
    <div className="flex flex-col gap-6">
      <p className="max-w-prose text-lg">
        {practice ? t.study.noWeakPointsText : nextDueAt ? <>{t.review.nextDue} <When iso={nextDueAt} />. {t.study.nothingDueText}</> : t.review.doALesson}
      </p>
      <ul className="flex flex-col divide-y divide-grid border-y border-grid">
        {practice && dueTotal > 0 ? (
          <Step href={`/review?lang=${lang}`} title={t.study.goReview}>
            {dueTotal === 1 ? t.study.dueOne : format(t.study.dueMany, { count: dueTotal })}
          </Step>
        ) : null}
        {!practice && next.practiceCount > 0 ? (
          <Step href={`/review?mode=practice&lang=${lang}`} title={t.study.goPractice}>
            {next.practiceCount === 1 ? t.study.practiceOne : format(t.study.practiceMany, { count: next.practiceCount })}
          </Step>
        ) : null}
        {next.lesson ? (
          <Step href={`/learn/${next.lesson.id}`} title={next.lesson.started ? t.study.resumeLesson : t.study.nextLesson}>
            <MixedText text={next.lesson.title} lang={lang} />
          </Step>
        ) : null}
        {next.hasNotes ? (
          <Step href="/learn/notes" title={t.study.goNotes}>
            {t.study.notesText}
          </Step>
        ) : null}
      </ul>
      <Link href="/dashboard" className="inline-flex min-h-11 items-center self-start text-ai underline-offset-4 hover:underline">
        {t.review.backToday}
      </Link>
    </div>
  );
}
