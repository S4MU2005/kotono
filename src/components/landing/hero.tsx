import { MATERIAL } from "./material";
import { demoView } from "@/server/content/demo";
import { DEFAULT_INSTRUCTION } from "@/modules/i18n/locales";
import { getUiLocale } from "@/server/i18n/locale";
import { getMessages } from "@/server/i18n/messages";
import { LocalLink } from "@/components/nav/local-link";
import { DemoExercise } from "./demo-exercise";
import { ByLanguage, LanguageSwitch } from "./language-choice";
import { StartLink } from "./start-link";

async function HeroExercise({ lang }: { lang: "ja" | "ko" }) {
  const t = await getMessages();
  const { exercise, words } = MATERIAL[lang].hero;
  return (
    <DemoExercise
      exercise={demoView(exercise, DEFAULT_INSTRUCTION[await getUiLocale()])}
      help={
        <dl className="grid grid-cols-3 divide-x divide-dashed divide-grid border-y border-dashed border-grid py-2 text-center">
          {words.map((w) => (
            <div key={w.text} className="flex flex-col px-1">
              <dt className="flex flex-col">
                <span lang={lang} className="text-3xl leading-snug">{w.text}</span>
                <span className="text-small text-ink-muted">{w.roman}</span>
              </dt>
              <dd className="text-small">{t.landing.hero[w.place]}</dd>
            </div>
          ))}
        </dl>
      }
      afterRight={<p>{t.landing.hero.afterRight[lang]}</p>}
    />
  );
}

export async function Hero() {
  const t = await getMessages();
  return (
    <section className="mx-auto grid w-full max-w-6xl gap-10 px-6 pt-6 pb-16 lg:grid-cols-[5fr_6fr] lg:gap-16 lg:pt-8">
      <div className="flex flex-col gap-5 lg:pt-16">
        <h1 className="text-display font-bold text-balance sm:text-5xl sm:leading-tight">
          <span className="sr-only">Kotono: </span>
          <span>{t.home.tagline}</span>
        </h1>
        <p className="max-w-md text-lg leading-relaxed">{t.landing.hero.promise}</p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <StartLink>{t.home.start}</StartLink>
          <LocalLink href="/login" className="inline-flex min-h-11 items-center text-ai underline-offset-4 hover:underline">
            {t.home.haveAccount}
          </LocalLink>
        </div>
        <p className="text-small text-ink-muted">{t.landing.hero.free}</p>
      </div>
      <div className="paper-card flex flex-col gap-4 rounded-[var(--radius-stage)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold">{t.landing.hero.demoTitle}</h2>
          <LanguageSwitch />
        </div>
        <ByLanguage ja={<HeroExercise lang="ja" />} ko={<HeroExercise lang="ko" />} />
      </div>
    </section>
  );
}
