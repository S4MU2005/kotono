import { catalog } from "@/server/content/catalog";
import { getMessages } from "@/server/i18n/messages";
import { getUiLocale } from "@/server/i18n/locale";
import { DEFAULT_INSTRUCTION } from "@/modules/i18n/locales";
import { format } from "@/modules/i18n/messages";
import { pickText } from "@/modules/i18n/content";
import { splitUnitTitle } from "@/modules/i18n/scripts";
import { TRACKS } from "@/modules/content/track";
import { ByLanguage } from "./language-choice";
import { MATERIAL } from "./material";
import { MixedText } from "./mixed-text";

async function Track({ lang }: { lang: "ja" | "ko" }) {
  const t = await getMessages();
  const locale = DEFAULT_INSTRUCTION[await getUiLocale()];
  const { exercise, item: itemId } = MATERIAL[lang].tracks;
  const item = catalog.item(itemId)!;
  const scene = (track: (typeof TRACKS)[number]) => {
    const ex = (catalog.exercise(`${exercise}.${track}`) ?? catalog.exercise(exercise)!).exercise;
    return pickText(ex.type === "contextual_translation" ? ex.payload.situation : ex.prompt, locale);
  };
  return (
    <div className="grid gap-8 lg:grid-cols-[2fr_3fr] lg:gap-16">
      <div>
        <p lang={lang} className="text-4xl leading-snug">{item.text}</p>
        <p className="text-ink-muted">{item.romanization}</p>
        <p className="text-lg">{pickText(item.meaning, locale)}</p>
      </div>
      <dl className="divide-y divide-grid border-y border-grid">
        {TRACKS.map((track) => (
          <div key={track} className="grid gap-1 py-4 sm:grid-cols-[11rem_1fr] sm:gap-4">
            <dt className="font-semibold">{t.account.tracks[track]}</dt>
            <dd><MixedText text={scene(track)} /></dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export async function Curriculum() {
  const t = await getMessages();
  const locale = DEFAULT_INSTRUCTION[await getUiLocale()];
  return (
    <section className="border-t border-grid">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-16">
        <div className="flex flex-col gap-3">
          <h2 className="text-h1 font-bold text-balance">{t.landing.curriculum.title}</h2>
          <p className="max-w-prose text-lg">{t.landing.curriculum.intro}</p>
        </div>
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          {catalog.courses().map((course) => (
            <div key={course.language} data-lang-theme={course.language} className="flex flex-col gap-6">
              <h3 className="w-fit rounded-[4px] bg-accent px-3 py-1 font-semibold text-on-accent">{t.common.languages[course.language]}</h3>
              <ol className="flex flex-col gap-8">
                {course.units.map((unit) => {
                  const { title, native } = splitUnitTitle(pickText(unit.title, locale));
                  return (
                    <li key={unit.id} className="flex flex-col gap-1">
                      <h4 className="flex flex-col">
                        {native ? <span lang={course.language} className="text-3xl leading-snug">{native}</span> : null}
                        <span className="font-semibold">{title}</span>
                      </h4>
                      <p className="max-w-prose"><MixedText text={pickText(unit.canDo, locale)} /></p>
                      <details>
                        <summary className="flex min-h-11 w-fit cursor-pointer items-center text-ai underline-offset-4 hover:underline">
                          {format(t.landing.curriculum.seeLessons, { count: unit.lessons.length })}
                        </summary>
                        <ol className="flex list-decimal flex-col gap-1 pb-2 pl-6 marker:text-ink-muted">
                          {unit.lessons.map((lesson) => (
                            <li key={lesson.id}><MixedText text={pickText(lesson.title, locale)} /></li>
                          ))}
                        </ol>
                      </details>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-6 pt-6">
          <div className="flex flex-col gap-2">
            <h3 className="text-h2 font-bold">{t.landing.tracks.title}</h3>
            <p className="max-w-prose">{t.landing.tracks.intro}</p>
          </div>
          <ByLanguage ja={<Track lang="ja" />} ko={<Track lang="ko" />} />
        </div>
      </div>
    </section>
  );
}
