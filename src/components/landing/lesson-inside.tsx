import { catalog } from "@/server/content/catalog";
import { demoView } from "@/server/content/demo";
import { getMessages } from "@/server/i18n/messages";
import { getUiLocale } from "@/server/i18n/locale";
import { DEFAULT_INSTRUCTION } from "@/modules/i18n/locales";
import { pickText } from "@/modules/i18n/content";
import { DemoExercise } from "./demo-exercise";
import { ByLanguage } from "./language-choice";
import { MATERIAL } from "./material";
import { MixedText } from "./mixed-text";

async function Lesson({ lang }: { lang: "ja" | "ko" }) {
  const t = await getMessages();
  const locale = DEFAULT_INSTRUCTION[await getUiLocale()];
  const { id, exercise } = MATERIAL[lang].lesson;
  const lesson = catalog.lesson(id)!.lesson;
  const dialogue = lesson.blocks.find((b) => b.kind === "dialogue")!;
  const rule = lesson.blocks.find((b) => b.kind === "grammar")!;
  return (
    <div className="flex flex-col gap-8">
      <p className="text-ink-muted">
        {t.landing.lesson.from} <cite className="not-italic text-ink"><MixedText text={pickText(lesson.title, locale)} /></cite>
      </p>
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="flex flex-col gap-5">
          <h3 className="font-semibold">{t.landing.lesson.example}</h3>
          <dl className="flex flex-col gap-5">
            {dialogue.lines.map((line, i) => (
              <div key={i} className="grid gap-x-3 sm:grid-cols-[4.5rem_1fr]">
                <dt lang={lang} className="text-small text-ink-muted sm:pt-2.5">{line.speaker}</dt>
                <dd>
                  <p lang={lang} className="break-keep text-target-lg">{line.text}</p>
                  {line.romanization ? <p className="text-small text-ink-muted">{line.romanization}</p> : null}
                  <p>{pickText(line.translation, locale)}</p>
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="flex flex-col gap-10">
          <div className="flex flex-col gap-3 border-l-4 border-accent pl-5">
            <h3 className="font-semibold">{t.landing.lesson.rule}</h3>
            <p className="text-h2"><MixedText text={pickText(rule.title, locale)} /></p>
            <p className="max-w-prose"><MixedText text={pickText(rule.explanation, locale)} /></p>
          </div>
          <div className="paper-card flex flex-col gap-3 rounded-[var(--radius-stage)] p-5 sm:p-6">
            <h3 className="font-semibold">{t.landing.lesson.use}</h3>
            <DemoExercise exercise={demoView(exercise, locale)} />
          </div>
        </div>
      </div>
    </div>
  );
}

export async function LessonInside() {
  const t = await getMessages();
  return (
    <section className="border-t border-grid">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-6 py-16">
        <h2 className="text-h1 font-bold text-balance">{t.landing.lesson.title}</h2>
        <ByLanguage ja={<Lesson lang="ja" />} ko={<Lesson lang="ko" />} />
      </div>
    </section>
  );
}
