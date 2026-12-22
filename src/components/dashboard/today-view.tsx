import { LocalLink as Link } from "@/components/nav/local-link";
import type { InstructionLocale, UiLocale } from "@/modules/i18n/locales";
import { format, type Messages } from "@/modules/i18n/messages";
import type { DashboardData } from "@/server/learning/dashboard";
import { CanDoList, Forecast, Memory, Passport, Streak, UnitPromise } from "./progress";
import { Bone, Loading } from "./skeleton";
import { TodayHero, WeakList } from "./today-hero";

type Props = { d: DashboardData; t: Messages; locale: UiLocale; instruction: InstructionLocale };

/** Tela Hoje: primeiro a ação, depois o progresso. */
export function TodayView({ d, t, locale, instruction }: Props) {
  const weakIsMain = d.actions[0]?.kind === "practice";
  return (
    <div className="flex flex-col gap-10">
      <TodayHero d={d} t={t} instruction={instruction} />
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-12">
        <div className="flex flex-col gap-10">
          {d.isNew ? (
            <UnitPromise d={d} t={t} />
          ) : (
            <>
              <Forecast days={d.forecast} t={t} locale={locale} lang={d.language} />
              <CanDoList d={d} t={t} />
              {d.weak.length > 0 && !weakIsMain ? (
                <section aria-labelledby="weak" className="flex flex-col gap-1">
                  <h2 id="weak" className="text-lg font-semibold">{t.today.weakTitle}</h2>
                  <WeakList d={d} t={t} />
                  {/* Quando a prática já está no plano de hoje, o link de cima basta. */}
                  {d.actions.some((a) => a.kind === "practice") ? null : (
                    <Link href="/review?mode=practice" className="inline-flex min-h-11 items-center self-start text-ai underline underline-offset-4">
                      {t.dashboard.practiceNow}
                    </Link>
                  )}
                </section>
              ) : null}
              <Memory d={d} t={t} locale={locale} />
            </>
          )}
        </div>
        <aside aria-label={t.dashboard.progress} className="flex flex-col gap-8">
          <Streak d={d} t={t} />
          <Passport d={d} t={t} />
          <div className="flex flex-col">
            {d.isNew ? null : (
              <Link href="/learn/notes" className="inline-flex min-h-11 items-center text-ai underline underline-offset-4">
                {t.today.openNotes}
              </Link>
            )}
            {d.otherLanguage ? (
              <Link href="/onboarding" className="inline-flex min-h-11 items-center text-ai underline underline-offset-4">
                {format(t.dashboard.startAlso, { language: t.dashboard.languageInSentence[d.otherLanguage] })}
              </Link>
            ) : null}
          </div>
        </aside>
      </div>
    </div>
  );
}

export function TodaySkeleton({ label }: { label: string }) {
  return (
    <Loading label={label} className="flex flex-col gap-10">
      <div className="paper-card grid overflow-hidden rounded-[var(--radius-panel)] md:grid-cols-2">
        <div className="flex min-h-64 flex-col gap-4 bg-grid/40 p-8">
          <Bone className="h-9 w-3/4" />
          <Bone className="h-5 w-1/2" />
          <Bone className="mt-auto h-12 w-44" />
        </div>
        <div className="hidden items-center p-7 md:flex">
          <Bone className="h-44 w-full" />
        </div>
      </div>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-12">
        <div className="flex flex-col gap-4">
          <Bone className="h-5 w-56" />
          <Bone className="h-32" />
          <Bone className="h-11" />
          <Bone className="h-11" />
        </div>
        <div className="flex flex-col gap-4">
          <Bone className="h-16 w-40" />
          <Bone className="h-44" />
        </div>
      </div>
    </Loading>
  );
}
