import { getMessages } from "@/server/i18n/messages";
import { localeRedirect } from "@/server/i18n/locale";
import { getInstructionLocale } from "@/server/i18n/instruction";
import { LocalLink as Link } from "@/components/nav/local-link";
import { Suspense } from "react";
import { When } from "@/components/dashboard/when";
import { createSupabaseServerClient, getCurrentUserId } from "@/server/db/supabase-server";
import { getActiveLearning, loadDashboard, type DashboardData } from "@/server/learning/dashboard";
import { LanguageSwitcher } from "@/components/nav/language-switcher";
import { COMPETENCES } from "@/modules/learning/mastery";
import { format, type Messages } from "@/modules/i18n/messages";

export async function generateMetadata() {
  const t = await getMessages();
  return { title: t.meta.today };
}

const NATIVE = { ja: "日本語", ko: "한국어" } as const;

function Card({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`paper-card flex flex-col gap-3 rounded-[var(--radius-panel)] p-5 ${className}`} aria-label={title}>
      <h2 className="text-small text-ink-muted">{title}</h2>
      {children}
    </section>
  );
}

function Plan({ d, t }: { d: DashboardData; t: Messages }) {
  const items: { href: string; title: string; detail: string; minutes: number }[] = [];
  if (d.plan.reviews.count > 0)
    items.push({ href: "/review", title: format(t.dashboard.reviews, { count: d.plan.reviews.count }), detail: t.dashboard.reviewsDetail, minutes: d.plan.reviews.minutes });
  if (d.plan.lesson && d.nextLesson) items.push({ href: `/learn/${d.nextLesson.id}`, title: d.nextLesson.title, detail: d.nextLesson.canDo, minutes: d.plan.lesson.minutes });
  if (d.plan.practice)
    items.push({ href: "/review?mode=practice", title: t.dashboard.weakPractice, detail: d.weak.map((w) => w.label).join(" · "), minutes: d.plan.practice.minutes });

  return (
    <section data-lang-theme={d.language} className="overflow-hidden rounded-[var(--radius-panel)] shadow-[0_12px_26px_-16px_rgb(var(--shadow)/0.45)]">
      <div className="relative bg-accent px-6 py-6 text-on-accent">
        <span aria-hidden lang={d.language} className="pointer-events-none absolute -top-8 right-3 text-[8rem] leading-none opacity-10">
          {d.language === "ja" ? "日" : "한"}
        </span>
        <p className="text-small opacity-85">
          <span lang={d.language}>{NATIVE[d.language]}</span> · {t.dashboard.todayPlan} · {d.dailyMinutes} min
        </p>
        <h2 className="text-h1 font-bold">{items.length ? t.dashboard.yourStudy : t.dashboard.allDone}</h2>
      </div>
      <div className="flex flex-col gap-1 bg-sheet p-3">
        {d.plan.overloaded ? <p className="px-3 py-2 text-small text-review">{t.dashboard.overloaded}</p> : null}
        {items.length === 0 ? (
          <p className="px-3 py-3 text-ink-muted">
            {t.dashboard.noReviews}
            {d.nextDueAt ? (
              <>
                {" "}
                {t.dashboard.nextDue} <When iso={d.nextDueAt} />.
              </>
            ) : null}{" "}
            {d.nextLesson ? null : t.dashboard.allLessonsDone}
          </p>
        ) : null}
        <ol className="flex flex-col">
          {items.map((item, i) => (
            <li key={item.href}>
              <Link href={item.href} className="flex items-center gap-4 rounded-[10px] px-3 py-3 hover:bg-paper">
                <span aria-hidden className={`grid size-9 shrink-0 place-items-center rounded-full border-2 text-small font-bold ${i === 0 ? "border-stamp text-stamp" : "border-grid text-ink-muted"}`}>
                  {i + 1}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="font-semibold">{item.title}</span>
                  <span className="truncate text-small text-ink-muted">{item.detail}</span>
                </span>
                <span className="text-small text-ink-muted">~{item.minutes} min</span>
              </Link>
            </li>
          ))}
        </ol>
        {items[0] ? (
          <Link href={items[0].href} className="m-3 min-h-12 rounded-[var(--radius-control)] bg-accent px-6 py-3 text-center font-semibold text-on-accent">
            {t.dashboard.start}
          </Link>
        ) : null}
      </div>
    </section>
  );
}

async function Dashboard() {
  const t = await getMessages();
  const userId = await getCurrentUserId();
  const db = await createSupabaseServerClient();
  if (!userId || !db) return localeRedirect("/login");
  const learning = await getActiveLearning(db);
  if (!learning) return localeRedirect("/onboarding");
  const { language, dailyMinutes } = learning.active;
  const d = await loadDashboard(db, language, dailyMinutes, await getInstructionLocale());

  return (
    <div className="flex flex-col gap-6">
      <LanguageSwitcher active={language} languages={learning.languages} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex flex-col gap-6">
          <Plan d={d} t={t} />
          {d.weak.length > 0 ? (
            <Card title={t.dashboard.weakTitle}>
              <ul className="flex flex-col gap-2">
                {d.weak.map((w) => (
                  <li key={w.key} className="flex items-center justify-between gap-3">
                    <span lang={d.language}>{w.label}</span>
                    <span className="text-small text-ink-muted">{format(t.dashboard.errors, { count: w.count })}</span>
                  </li>
                ))}
              </ul>
              <Link href="/review?mode=practice" className="self-start text-ai underline-offset-4 hover:underline">
                {t.dashboard.practiceNow}
              </Link>
            </Card>
          ) : null}
          {d.otherLanguage ? (
            <Link href="/onboarding" className="text-small text-ai underline-offset-4 hover:underline">
              {format(t.dashboard.startAlso, { language: t.dashboard.languageInSentence[d.otherLanguage] })}
            </Link>
          ) : null}
        </div>

        <aside className="flex flex-col gap-6" aria-label={t.dashboard.progress}>
          <Card title={t.dashboard.streak}>
            <p className="flex items-baseline gap-2">
              <span className="text-display font-bold text-stamp">{d.dayStreak}</span>
              <span>{d.dayStreak === 1 ? t.dashboard.streakDay : t.dashboard.streakDays}</span>
            </p>
            <p className="text-small text-ink-muted">{d.weekMinutes === 0 && d.weekPracticed ? t.dashboard.weekUnderMinute : format(t.dashboard.weekMinutes, { minutes: d.weekMinutes })}</p>
          </Card>

          {d.passport ? (
            <Card title={format(t.dashboard.passport, { unit: d.passport.unitTitle })}>
              <ol className="grid grid-cols-4 gap-2" lang={d.language}>
                {d.passport.stamps.map((s) => (
                  <li
                    key={s.lessonId}
                    title={s.title}
                    className={`grid aspect-square place-items-center text-xl ${s.isMission ? "rounded-[8px] ring-2 ring-offset-2 ring-offset-sheet ring-current/40" : d.language === "ja" ? "rounded-full" : "rounded-[6px]"} ${
                      s.done ? "-rotate-6 border-[3px] border-stamp text-stamp" : "border-[1.5px] border-dashed border-grid text-grid"
                    }`}
                  >
                    <span aria-hidden>{s.glyph}</span>
                    <span className="sr-only">
                      {s.title}: {s.done ? t.dashboard.passportDone : t.dashboard.passportPending}
                    </span>
                  </li>
                ))}
              </ol>
            </Card>
          ) : null}

          <Card title={t.dashboard.competences}>
            <ul className="flex flex-col gap-3">
              {COMPETENCES.map((c) => {
                const s = d.competences[c];
                const pct = s.score === null ? 0 : Math.round(s.score * 100);
                return (
                  <li key={c} className="flex flex-col gap-1">
                    <div className="flex justify-between text-small">
                      <span>{t.dashboard.competence[c]}</span>
                      <span className="text-ink-muted">
                        {c === "pronunciation"
                          ? t.dashboard.notMeasured
                          : s.score === null
                            ? t.dashboard.noData
                            : `${pct}%${s.learning ? ` · ${format(t.dashboard.learning, { count: s.learning })}` : ""}`}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-grid" aria-hidden>
                      <div className="h-full bg-ai" style={{ width: `${pct}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="text-small text-ink-muted">{t.dashboard.masteryNote}</p>
          </Card>
        </aside>
      </div>
    </div>
  );
}

export default async function DashboardPage() {
  const t = await getMessages();
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-5 py-8">
      <h1 className="text-h1 font-semibold">{t.dashboard.title}</h1>
      <Suspense fallback={<p className="text-ink-muted">{t.common.loading}</p>}>
        <Dashboard />
      </Suspense>
    </main>
  );
}
