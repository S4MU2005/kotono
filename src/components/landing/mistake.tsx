import { contrasts } from "../../../content";
import { demoView } from "@/server/content/demo";
import { getMessages } from "@/server/i18n/messages";
import { getUiLocale } from "@/server/i18n/locale";
import { DEFAULT_INSTRUCTION } from "@/modules/i18n/locales";
import { format } from "@/modules/i18n/messages";
import { pickText } from "@/modules/i18n/content";
import { OVERCOME_DAYS, RECURRING_COUNT, RECURRING_WINDOW_MS } from "@/modules/learning/error-journey";
import { DemoExercise } from "./demo-exercise";
import { ByLanguage } from "./language-choice";
import { MATERIAL } from "./material";
import { MixedText } from "./mixed-text";

async function Contrast({ lang }: { lang: "ja" | "ko" }) {
  const t = await getMessages();
  const locale = DEFAULT_INSTRUCTION[await getUiLocale()];
  const { exercise, tag, pairs } = MATERIAL[lang].mistake;
  return (
    <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-16">
      <div className="paper-card rounded-[var(--radius-stage)] p-5 sm:p-6">
        <DemoExercise exercise={demoView(exercise, locale)} />
      </div>
      <div className="flex flex-col gap-4">
        <h3 className="font-semibold">{t.landing.mistake.compare}</h3>
        <dl className="flex flex-col divide-y divide-grid border-y border-grid">
          {pairs.map((pair) => (
            <div key={pair.text} className="py-3">
              <dt lang={lang} className="text-3xl leading-relaxed sm:text-4xl sm:leading-relaxed">{pair.text}</dt>
              <dd className="text-lg text-ink-muted">{pair.meaning[locale]}</dd>
            </div>
          ))}
        </dl>
        <p className="max-w-prose"><MixedText text={pickText(contrasts[tag], locale)} /></p>
      </div>
    </div>
  );
}

export async function Mistake() {
  const t = await getMessages();
  return (
    <section className="border-t border-grid">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-16">
        <div className="flex flex-col gap-3">
          <h2 className="text-h1 font-bold text-balance">{t.landing.mistake.title}</h2>
          <p className="max-w-prose text-lg">{t.landing.mistake.intro}</p>
        </div>
        <ByLanguage ja={<Contrast lang="ja" />} ko={<Contrast lang="ko" />} />
        <p className="max-w-prose">
          {format(t.landing.mistake.repeat, { count: RECURRING_COUNT, window: RECURRING_WINDOW_MS / 86_400_000, days: OVERCOME_DAYS })}
        </p>
      </div>
    </section>
  );
}
