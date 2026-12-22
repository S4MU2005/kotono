import { NotebookText } from "lucide-react";
import { LocalLink as Link } from "@/components/nav/local-link";
import { BCP47, type UiLocale } from "@/modules/i18n/locales";
import { format, type Messages } from "@/modules/i18n/messages";
import { COMPETENCES, type Competence } from "@/modules/learning/competences";
import type { ForecastDay } from "@/modules/learning/forecast";
import type { DashboardData } from "@/server/learning/dashboard";
import { MixedText } from "./mixed-text";

type Props = { d: DashboardData; t: Messages; locale: UiLocale };

const LINK = "inline-flex min-h-11 items-center self-start text-ai underline underline-offset-4";

/** Quantas revisões vencem em cada um dos próximos 7 dias. O número fica sempre escrito sobre a barra. */
export function Forecast({ days, t, locale, lang }: { days: ForecastDay[]; t: Messages; locale: UiLocale; lang: "ja" | "ko" }) {
  const max = Math.max(...days.map((d) => d.count));
  const date = (day: string, options: Intl.DateTimeFormatOptions) => new Date(`${day}T12:00:00Z`).toLocaleDateString(BCP47[locale], { ...options, timeZone: "UTC" });
  return (
    <section aria-labelledby="forecast" data-lang-theme={lang} className="flex flex-col gap-3">
      <h2 id="forecast" className="text-lg font-semibold">{t.today.forecast}</h2>
      {max === 0 ? (
        <p className="text-ink-muted">{t.today.forecastNone}</p>
      ) : (
        <ol className="grid grid-cols-7">
          {days.map((d, i) => (
            <li key={d.day} title={`${date(d.day, { day: "numeric", month: "long" })}: ${d.count === 1 ? t.today.reviewOne : format(t.today.reviewMany, { count: d.count })}`} className="flex flex-col items-center gap-1">
              <span className="flex h-28 w-full flex-col items-center justify-end gap-1 border-b border-ink-muted/50">
                <span className={`text-small ${i === 0 ? "font-bold" : d.count === 0 ? "text-ink-muted" : ""}`}>{d.count}</span>
                {d.count > 0 ? <span aria-hidden className="w-full max-w-9 rounded-t-[4px] bg-accent" style={{ height: `${Math.max(5, (d.count / max) * 78)}%` }} /> : null}
              </span>
              <span className={`text-small ${i === 0 ? "font-bold" : "text-ink-muted"}`}>{i === 0 ? t.today.forecastToday : date(d.day, { weekday: "short" }).replace(".", "")}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

const SHOWN_CAN_DO = 5;

/** O que o aluno já sabe fazer: os can-do das aulas carimbadas, cada um levando às notas da aula. */
export function CanDoList({ d, t }: Omit<Props, "locale">) {
  if (d.canDo.length === 0) return null;
  return (
    <section aria-labelledby="you-can" className="flex flex-col gap-2">
      <h2 id="you-can" className="text-lg font-semibold">{t.today.youCan}</h2>
      <ul className="flex flex-col">
        {d.canDo.slice(0, SHOWN_CAN_DO).map((c) => {
          const text = <MixedText text={c.text} lang={d.language} />;
          return (
            <li key={c.lessonId} className="flex gap-3 border-b border-grid last:border-b-0">
              <span aria-hidden className={`mt-4 size-3 shrink-0 -rotate-6 border-2 border-stamp ${d.language === "ja" ? "rounded-full" : "rounded-[3px]"}`} />
              {c.isMission ? (
                <span className="py-2.5">{text}</span>
              ) : (
                <Link href={`/learn/notes#${c.lessonId}`} className="flex min-h-11 flex-1 items-center py-2.5 underline-offset-4 hover:underline">
                  <span className="flex-1">{text}</span>
                  <NotebookText aria-hidden className="size-4 shrink-0 text-ink-muted" />
                </Link>
              )}
            </li>
          );
        })}
      </ul>
      {d.canDo.length > SHOWN_CAN_DO ? (
        <Link href="/learn" className={LINK}>
          {format(t.today.youCanMore, { count: d.canDo.length })}
        </Link>
      ) : null}
    </section>
  );
}

/** Para quem ainda não começou: o que a unidade ensina a fazer, aula por aula. */
export function UnitPromise({ d, t }: Omit<Props, "locale">) {
  return (
    <section aria-labelledby="will-be-able" className="flex flex-col gap-3">
      <h2 id="will-be-able" className="text-h2">{t.today.willBeAble}</h2>
      <ol className="flex flex-col">
        {d.unitCanDo.map((c, i) => (
          <li key={i} className="flex items-baseline gap-4 border-b border-grid py-2.5 last:border-b-0">
            <span aria-hidden className="w-4 shrink-0 text-right font-bold text-ink-muted">{i + 1}</span>
            <span>
              <MixedText text={c} lang={d.language} />
            </span>
          </li>
        ))}
      </ol>
      <p className="max-w-prose text-small text-ink-muted">{t.today.newLearner}</p>
    </section>
  );
}

export function Streak({ d, t }: Omit<Props, "locale">) {
  return (
    <section aria-label={t.dashboard.streak} className="flex flex-col gap-1">
      <h2 className="text-lg font-semibold">{t.dashboard.streak}</h2>
      {d.dayStreak === 0 ? (
        <p>{t.today.streakStart}</p>
      ) : (
        <p className="flex items-baseline gap-2">
          <span className="text-display font-bold text-stamp">{d.dayStreak}</span>
          <span>{d.dayStreak === 1 ? t.dashboard.streakDay : t.dashboard.streakDays}</span>
        </p>
      )}
      {d.weekPracticed ? (
        <p className="text-small text-ink-muted">{d.weekMinutes === 0 ? t.dashboard.weekUnderMinute : format(t.dashboard.weekMinutes, { minutes: d.weekMinutes })}</p>
      ) : null}
    </section>
  );
}

export function Passport({ d, t }: Omit<Props, "locale">) {
  if (!d.passport) return null;
  const title = format(t.dashboard.passport.replace(" · ", ": "), { unit: d.passport.unitTitle });
  return (
    <section aria-label={title} className="paper-card flex flex-col gap-4 rounded-[var(--radius-stage)] p-5">
      <h2 className="text-lg font-semibold">
        <MixedText text={title} lang={d.language} />
      </h2>
      <ol className="grid grid-cols-4 gap-2.5">
        {d.passport.stamps.map((s) => (
          <li
            key={s.lessonId}
            title={s.title}
            className={`grid aspect-square place-items-center text-xl ${s.isMission ? "rounded-[8px] outline-2 outline-offset-2 outline-current/40" : d.language === "ja" ? "rounded-full" : "rounded-[6px]"} ${
              s.done ? "-rotate-6 border-[3px] border-stamp text-stamp" : "border-[1.5px] border-dashed border-ink-muted/50 text-ink-muted"
            }`}
          >
            <span aria-hidden lang={d.language}>{s.glyph}</span>
            <span className="sr-only">
              {s.title}: {s.done ? t.dashboard.passportDone : t.dashboard.passportPending}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Memória e competências: número só para o que foi medido; o resto cabe em uma frase. */
export function Memory({ d, t, locale }: Props) {
  const measurable = COMPETENCES.filter((c) => c !== "conversation" && c !== "pronunciation");
  const measured = measurable.filter((c) => d.competences[c].known > 0);
  const learning = measurable.filter((c) => d.competences[c].known === 0 && d.competences[c].learning > 0);
  const noData = measurable.filter((c) => d.competences[c].known + d.competences[c].learning === 0);
  const list = (items: Competence[], detail = false) =>
    new Intl.ListFormat(BCP47[locale], { type: "conjunction" }).format(items.map((c) => `${t.dashboard.competence[c].toLocaleLowerCase(BCP47[locale])}${detail ? ` (${d.competences[c].learning})` : ""}`));
  const { rate, reviews, missing } = d.retention;
  if (measured.length + learning.length === 0) return null;
  return (
    <section aria-labelledby="memory" data-lang-theme={d.language} className="grid gap-x-10 gap-y-4 sm:grid-cols-2">
      <h2 id="memory" className="sm:col-span-2 text-lg font-semibold">{t.today.retention}</h2>
      {rate === null ? (
        <p className="text-small text-ink-muted">{missing === 1 ? t.today.retentionMissingOne : format(t.today.retentionMissingMany, { count: missing })}</p>
      ) : (
        <div className="flex flex-col gap-1">
          <p className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-display font-bold">{Math.round(rate * 100)}%</span>
            <span>{t.today.retentionValue}</span>
          </p>
          <p className="text-small text-ink-muted">{format(t.today.retentionDetail, { count: reviews })}</p>
        </div>
      )}
      {measured.length > 0 ? (
        <ul className="flex flex-col gap-2.5">
          {measured.map((c) => {
            const pct = Math.round((d.competences[c].score ?? 0) * 100);
            return (
              <li key={c} className="flex flex-col gap-1">
                <span className="flex justify-between text-small">
                  <span>{t.dashboard.competence[c]}</span>
                  <span className="font-semibold">{pct}%</span>
                </span>
                <span aria-hidden className="h-2 overflow-hidden rounded-full bg-grid">
                  <span className="block h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
                </span>
              </li>
            );
          })}
        </ul>
      ) : null}
      <div className="flex max-w-prose flex-col gap-1.5 text-small text-ink-muted sm:col-span-2">
        {learning.length > 0 ? <p>{format(t.today.skillsLearning, { list: list(learning, true) })}</p> : null}
        <p>
          {noData.length > 0 ? `${format(t.today.skillsNoData, { list: list(noData) })} ` : ""}
          {t.today.skillsNotMeasured}
        </p>
        {measured.length > 0 ? <p>{t.dashboard.masteryNote}</p> : null}
      </div>
    </section>
  );
}
