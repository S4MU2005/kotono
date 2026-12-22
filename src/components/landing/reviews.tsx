import { catalog } from "@/server/content/catalog";
import { getMessages } from "@/server/i18n/messages";
import { getUiLocale } from "@/server/i18n/locale";
import { DEFAULT_INSTRUCTION } from "@/modules/i18n/locales";
import { format } from "@/modules/i18n/messages";
import { pickText } from "@/modules/i18n/content";
import type { CSSProperties } from "react";
import { ByLanguage } from "./language-choice";
import { MATERIAL, REVIEW_DAYS } from "./material";

type Step = { label: string; days: number } | { label: string; missed: true };

/** Raiz dos dias: mantém 5 e 293 dias legíveis na mesma escala. */
const extent = (steps: Step[]) => steps.reduce((sum, s) => sum + ("missed" in s ? 0 : Math.sqrt(s.days)), 0);
const FULL = extent(REVIEW_DAYS.remembered.map((days) => ({ label: "", days })));
const LONGEST = Math.sqrt(Math.max(...REVIEW_DAYS.remembered));

/** Cada faixa é a espera até a próxima revisão. As duas réguas usam a mesma escala; no celular, viram uma escada. */
function Ruler({ title, start, steps }: { title: string; start: string; steps: Step[] }) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="font-semibold">{title}</h3>
      <ol className="flex flex-col gap-1 sm:flex-row">
        <li className="flex min-h-9 w-fit items-center rounded-[4px] border-2 border-ink px-2.5 text-small font-semibold sm:min-h-11">{start}</li>
        {steps.map((step, i) =>
          "missed" in step ? (
            <li key={i} className="flex min-h-9 w-fit items-center rounded-[4px] border-2 border-dashed border-miss px-2.5 text-small font-semibold text-miss sm:min-h-11">
              {step.label}
            </li>
          ) : (
            <li
              key={i}
              className="flex min-h-9 w-(--share) min-w-fit items-center rounded-[4px] bg-accent px-2.5 text-small font-semibold whitespace-nowrap text-on-accent sm:min-h-11 sm:w-auto sm:grow-(--extent) sm:basis-0"
              style={{ "--extent": Math.sqrt(step.days), "--share": `${(Math.sqrt(step.days) / LONGEST) * 100}%` } as CSSProperties}
            >
              {step.label}
            </li>
          ),
        )}
        {extent(steps) < FULL ? <li role="presentation" aria-hidden className="hidden sm:block" style={{ flexGrow: FULL - extent(steps), flexBasis: 0 }} /> : null}
      </ol>
    </div>
  );
}

async function Word({ lang }: { lang: "ja" | "ko" }) {
  const item = catalog.item(MATERIAL[lang].reviewItem)!;
  const locale = DEFAULT_INSTRUCTION[await getUiLocale()];
  return (
    <div className="flex flex-col">
      <p lang={lang} className="text-6xl leading-tight">{item.text}</p>
      <p className="text-ink-muted">{item.romanization}</p>
      <p className="text-lg">{pickText(item.meaning, locale)}</p>
    </div>
  );
}

export async function Reviews() {
  const t = await getMessages();
  const r = t.landing.reviews;
  const step = (days: number): Step => ({ days, label: days === 1 ? r.day : format(r.days, { count: days }) });
  return (
    <section className="border-t border-grid">
      <div className="mx-auto grid w-full max-w-6xl gap-x-16 gap-y-8 px-6 py-16 lg:grid-cols-[2fr_3fr]">
        <div className="flex flex-col gap-3">
          <h2 className="text-h1 font-bold text-balance">{r.title}</h2>
          <p className="text-lg">{r.intro}</p>
        </div>
        <div className="flex flex-col gap-6">
          <ByLanguage ja={<Word lang="ja" />} ko={<Word lang="ko" />} />
          <Ruler title={r.remembered} start={r.lesson} steps={REVIEW_DAYS.remembered.map(step)} />
          <Ruler
            title={r.forgot}
            start={r.lesson}
            steps={[...REVIEW_DAYS.beforeMiss.map(step), { label: r.missed, missed: true }, { label: r.hour, days: REVIEW_DAYS.afterMissHours / 24 }, ...REVIEW_DAYS.afterMiss.map(step)]}
          />
          <p className="text-small text-ink-muted">{r.note}</p>
        </div>
      </div>
    </section>
  );
}
