import { format, type Messages } from "@/modules/i18n/messages";
import { pickText } from "@/modules/i18n/content";
import type { InstructionLocale } from "@/modules/i18n/locales";
import type { LessonPreview } from "@/modules/learning/lesson-preview";
import { MixedText } from "./mixed-text";

type Lang = "ja" | "ko";

const COLUMNS = 5;
const MAX_CELLS = 10;
/** Linhas-guia do meio do quadrado, como na folha de caligrafia. */
const GUIDES =
  "[background:linear-gradient(var(--grid),var(--grid))_center/1px_70%_no-repeat,linear-gradient(var(--grid),var(--grid))_center/70%_1px_no-repeat]";

/** Folha de caligrafia: um caractere por quadrado. Os quadrados que sobram ficam em branco. */
export function CharacterSheet({ characters, lang, t }: { characters: string[]; lang: Lang; t: Messages }) {
  const overflow = characters.length > MAX_CELLS;
  const shown = overflow ? characters.slice(0, MAX_CELLS - 1) : characters;
  const cells = shown.length + (overflow ? 1 : 0);
  const blanks = (COLUMNS - (cells % COLUMNS)) % COLUMNS;
  const cell = "grid aspect-square place-items-center border-r border-b border-grid";
  return (
    <ul className="grid grid-cols-5 border-t border-l border-grid">
      {shown.map((c) => (
        <li key={c} className={`@container ${cell} ${GUIDES}`}>
          <span lang={lang} className="text-[62cqw] leading-none">{c}</span>
        </li>
      ))}
      {overflow ? <li className={`${cell} px-1 text-center text-small text-ink-muted`}>{format(t.today.moreCharacters, { count: characters.length - shown.length })}</li> : null}
      {Array.from({ length: blanks }, (_, i) => (
        <li key={`blank-${i}`} aria-hidden className={cell} />
      ))}
    </ul>
  );
}

/** O que a próxima aula ensina, na própria língua: caracteres, palavras, uma fala ou os objetivos da Missão. */
export function LessonContents({ preview, lang, locale, t }: { preview: LessonPreview; lang: Lang; locale: InstructionLocale; t: Messages }) {
  const { characters, words, line, goals } = preview;
  const beside = characters.length > 0;
  return (
    <div className="flex w-full flex-col gap-4">
      {beside ? <CharacterSheet characters={characters} lang={lang} t={t} /> : null}
      {words.length > 0 ? (
        <ul aria-label={t.today.wordsInLesson} className={beside ? "flex flex-wrap gap-x-5 gap-y-1" : "flex flex-col divide-y divide-grid"}>
          {words.slice(0, 4).map((w) => (
            <li key={w.text} className={beside ? "flex items-baseline gap-2" : "flex flex-wrap items-baseline justify-between gap-x-4 py-2.5 first:pt-0 last:pb-0"}>
              <span lang={lang} className={beside ? "text-xl" : w.text.length > 7 ? "text-target-lg leading-snug" : "text-display"}>
                {w.text}
              </span>
              <span className="text-small text-ink-muted">
                <MixedText text={pickText(w.meaning, locale)} lang={lang} />
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      {line ? (
        <div className="flex flex-col gap-2">
          <p lang={lang} className="text-h1 leading-relaxed">
            {line.text}
          </p>
          <p className="text-ink-muted">{pickText(line.translation, locale)}</p>
        </div>
      ) : null}
      {goals.length > 0 ? (
        <div className="flex flex-col gap-2">
          <p className="font-semibold">{t.today.goalsInMission}</p>
          <ul className="flex list-disc flex-col gap-1.5 pl-5 marker:text-stamp">
            {goals.map((g, i) => (
              <li key={i}>
                <MixedText text={pickText(g, locale)} lang={lang} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
