import { LocalLink as Link } from "@/components/nav/local-link";
import { format, type Messages } from "@/modules/i18n/messages";
import { OVERCOME_DAYS } from "@/modules/learning/error-journey";
import type { LearnerSummary } from "@/server/learning/journey";

const SHOWN = 24;

/** O que o aluno já domina e o caminho dos erros que se repetiram, num idioma. */
export function Summary({ s, t }: { s: LearnerSummary; t: Messages }) {
  const open = s.journeys.filter((j) => j.status !== "overcome");
  const overcome = s.journeys.filter((j) => j.status === "overcome");
  const numbers = [
    [t.account.lessonsDone, s.lessonsDone],
    [t.account.lessonsMastered, s.lessonsMastered],
    [t.account.missionsPassed, s.missionsPassed],
  ] as const;
  return (
    <div className="flex flex-col gap-5">
      <dl className="grid grid-cols-3 gap-3 text-center">
        {numbers.map(([label, value]) => (
          <div key={label} className="paper-card flex flex-col-reverse justify-end rounded-[8px] px-2 py-3">
            <dt className="text-small text-ink-muted">{label}</dt>
            <dd className="text-h2 font-bold">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-col gap-2">
        <h3 className="font-semibold">{t.account.masteredTitle}</h3>
        <p className="text-small text-ink-muted">
          {s.practiced === 0 ? t.account.masteredNone : format(t.account.masteredCount, { known: s.mastered.length, total: s.practiced })}
        </p>
        {s.mastered.length > 0 ? (
          <ul className="flex flex-wrap gap-2" lang={s.language}>
            {s.mastered.slice(0, SHOWN).map((item) => (
              <li key={item.id} className="paper-card rounded-[6px] px-3 py-1 text-lg">{item.text}</li>
            ))}
          </ul>
        ) : null}
        {s.mastered.length > SHOWN ? (
          <Link href="/vocab" className="self-start text-ai underline-offset-4 hover:underline">{t.account.seeAll}</Link>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="font-semibold">{t.account.errorsTitle}</h3>
        {s.journeys.length === 0 ? <p className="text-small text-ink-muted">{t.account.errorsNone}</p> : null}
        {open.length > 0 ? (
          <>
            <ul className="flex flex-col divide-y divide-grid rounded-[var(--radius-panel)] bg-sheet">
              {open.map((j) => (
                <li key={j.tag} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3">
                  <span>{j.label}</span>
                  <span className="text-small text-ink-muted">{format(t.account.errorProgress, { days: j.goodDays, total: OVERCOME_DAYS })}</span>
                </li>
              ))}
            </ul>
            <p className="text-small text-ink-muted">{format(t.account.errorRule, { total: OVERCOME_DAYS })}</p>
            <Link href={`/review?mode=practice&lang=${s.language}`} className="min-h-11 self-start rounded-[var(--radius-control)] border border-grid px-5 py-2.5 font-semibold">
              {t.dashboard.practiceNow}
            </Link>
          </>
        ) : null}
        {overcome.length > 0 ? (
          <ul className="flex flex-col gap-1">
            {overcome.map((j) => (
              <li key={j.tag} className="text-success">✓ {j.label} · {t.account.overcome}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
