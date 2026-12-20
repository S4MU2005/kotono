import { LocalLink as Link } from "@/components/nav/local-link";
import { When } from "@/components/dashboard/when";
import { LanguageSwitcher } from "@/components/nav/language-switcher";
import { CharacterStage } from "@/components/learning/character-stage";
import { COMPETENCES } from "@/modules/learning/mastery";
import { format, type Messages } from "@/modules/i18n/messages";
import type { DashboardData, Language } from "@/server/learning/dashboard";

function Card({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`paper-card flex flex-col gap-3 rounded-[var(--radius-panel)] p-5 ${className}`} aria-label={title}>
      <h2 className="text-small text-ink-muted">{title}</h2>
      {children}
    </section>
  );
}

/** A próxima aula como uma página de caderno: o caractere dela sobre a grade, o título e o que o aluno vai conseguir fazer. */
function NextLesson({ d, t }: { d: DashboardData; t: Messages }) {
  const next = d.nextLesson;
  if (!next) {
    return (
      <section className="paper-card rounded-[var(--radius-panel)] p-6">
        <p className="text-lg">{t.dashboard.allLessonsDone}</p>
      </section>
    );
  }
  return (
    <section data-lang-theme={d.language} aria-labelledby="next-lesson" className="paper-card grid gap-6 rounded-[var(--radius-panel)] p-6 sm:grid-cols-[10rem_minmax(0,1fr)] sm:items-center sm:p-8">
      <div className="w-32 sm:w-40">
        <CharacterStage text={next.glyph} lang={d.language} size="sm" />
      </div>
      <div className="flex flex-col gap-3">
        <p className="text-small text-ink-muted">{next.unitTitle}</p>
        <h2 id="next-lesson" className="text-h1 font-bold leading-tight">
          {next.title}
        </h2>
        <p className="max-w-prose text-ink-muted">{format(t.lesson.youWillBeAble, { canDo: next.canDo })}</p>
        <Link href={`/learn/${next.id}`} className="mt-2 min-h-12 self-start rounded-[var(--radius-control)] bg-accent px-6 py-3 font-semibold text-on-accent">
          {next.started ? t.dashboard.continueLesson : t.dashboard.startLesson}
        </Link>
      </div>
    </section>
  );
}

/** O que está perto de ser esquecido, mostrado pelas próprias palavras e caracteres. */
function KeepFresh({ d, t }: { d: DashboardData; t: Messages }) {
  return (
    <section aria-labelledby="keep-fresh" className="flex flex-col gap-4">
      <h2 id="keep-fresh" className="text-h2 font-semibold">
        {t.dashboard.keepTitle}
      </h2>
      {d.plan.overloaded ? <p className="text-review">{t.dashboard.overloaded}</p> : null}
      {d.dueItems.length > 0 ? (
        <>
          <p className="text-ink-muted">{t.dashboard.keepDetail}</p>
          <ul className="flex flex-wrap gap-3">
            {d.dueItems.map((item) => (
              <li key={item.itemId} className="flex min-w-16 flex-col items-center gap-1 rounded-[var(--radius-panel)] border border-grid bg-sheet px-4 py-3">
                <span lang={d.language} className="text-target-lg leading-none">
                  {item.text}
                </span>
                {item.romanization ? (
                  <span className="text-small text-ink-muted">
                    {item.romanization}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
          <Link href="/review" className="min-h-12 self-start rounded-[var(--radius-control)] border-2 border-review px-6 py-2.5 font-semibold text-review hover:bg-sheet">
            {t.dashboard.reviewNow}
          </Link>
        </>
      ) : (
        <p className="text-ink-muted">
          {t.dashboard.noReviews}
          {d.nextDueAt ? (
            <>
              {" "}
              {t.dashboard.nextDue} <When iso={d.nextDueAt} />.
            </>
          ) : null}
        </p>
      )}
    </section>
  );
}

/** O painel "Hoje", só apresentação: a página real e a pré-visualização /design/dashboard usam o mesmo componente. */
export function DashboardView({ d, t, languages }: { d: DashboardData; t: Messages; languages: Language[] }) {
  const language = d.language;
  // Com revisões acumuladas, revisar vem antes da aula nova (planDay deixa a aula de fora do plano).
  const reviewFirst = d.plan.overloaded;
  return (
    <div className="flex flex-col gap-6">
      <LanguageSwitcher active={language} languages={languages} />
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-8">
        <div className="flex flex-col gap-10">
          {reviewFirst ? <KeepFresh d={d} t={t} /> : null}
          <NextLesson d={d} t={t} />
          {reviewFirst ? null : <KeepFresh d={d} t={t} />}
          {d.weak.length > 0 ? (
            <section aria-labelledby="weak" className="flex flex-col gap-3">
              <h2 id="weak" className="text-h2 font-semibold">
                {t.dashboard.weakTitle}
              </h2>
              <ul className="flex flex-col gap-2">
                {d.weak.map((w) => (
                  <li key={w.key} className="flex items-center justify-between gap-3 border-b border-grid pb-2">
                    <span lang={d.language} className="text-target-lg leading-tight">
                      {w.label}
                    </span>
                    <span className="text-small text-ink-muted">{format(t.dashboard.errors, { count: w.count })}</span>
                  </li>
                ))}
              </ul>
              <Link href="/review?mode=practice" className="self-start text-ai underline-offset-4 hover:underline">
                {t.dashboard.practiceNow}
              </Link>
            </section>
          ) : null}
          {d.otherLanguage ? (
            <Link href="/onboarding" className="text-small text-ai underline-offset-4 hover:underline">
              {format(t.dashboard.startAlso, { language: t.dashboard.languageInSentence[d.otherLanguage] })}
            </Link>
          ) : null}
        </div>

        <aside className="flex flex-col gap-6" aria-label={t.dashboard.progress}>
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

          <Card title={t.dashboard.streak}>
            <p className="flex items-baseline gap-2">
              <span className="text-display font-bold text-stamp">{d.dayStreak}</span>
              <span>{d.dayStreak === 1 ? t.dashboard.streakDay : t.dashboard.streakDays}</span>
            </p>
            <p className="text-small text-ink-muted">
              {d.weekMinutes === 0 && d.weekPracticed ? t.dashboard.weekUnderMinute : format(t.dashboard.weekMinutes, { minutes: d.weekMinutes })}{" "}
              {format(t.dashboard.dailyGoal, { minutes: d.dailyMinutes })}
            </p>
          </Card>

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
