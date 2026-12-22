import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { pickText } from "@/modules/i18n/content";
import type { InstructionLocale } from "@/modules/i18n/locales";
import { lessonSentences, lessonsTeaching, sentencesFor } from "@/modules/library/sentences";
import { catalog } from "@/server/content/catalog";
import { loadScript, loadVocab, type Language, type ScriptChar, type VocabEntry } from "./dashboard";
import { getProgress } from "./queries";

type LessonRef = { id: string; title: string };
export type LibrarySentence = { text: string; romanization?: string; translation: string; start: number; end: number; lesson: LessonRef };
export type LibraryEntry = VocabEntry & { sentences: LibrarySentence[]; lesson: LessonRef | null };
export type LibraryChar = ScriptChar & { opened: boolean };
export type LibraryWord = { text: string; meaning: string };
/** Primeiras palavras da próxima aula com vocabulário, para a tela vazia. */
export type NextWords = { lesson: string; words: string[] };

const lessonsOf = (language: Language) => catalog.course(language)?.units.flatMap((u) => u.lessons) ?? [];

/** Acrescenta as frases e a aula de cada item, só das aulas que o aluno já abriu. */
export function withLessons(language: Language, entries: VocabEntry[], opened: ReadonlySet<string>, locale: InstructionLocale): LibraryEntry[] {
  const lessons = lessonsOf(language).filter((l) => opened.has(l.id));
  const ref = new Map(lessons.map((l) => [l.id, { id: l.id, title: pickText(l.title, locale) }]));
  const pool = lessons.flatMap(lessonSentences);
  const words = new Set(catalog.course(language)?.items.map((i) => i.text));
  return entries.map((entry) => {
    const item = catalog.item(entry.itemId)!;
    const teaching = lessonsTeaching(item.id, lessons)[0];
    return {
      ...entry,
      lesson: teaching ? ref.get(teaching.id)! : null,
      sentences: sentencesFor(item, pool, words).map((s) => ({
        text: s.text,
        romanization: s.romanization,
        translation: pickText(s.translation, locale),
        start: s.start,
        end: s.end,
        lesson: ref.get(s.lessonId)!,
      })),
    };
  });
}

export function nextWords(language: Language, opened: ReadonlySet<string>, locale: InstructionLocale): NextWords | null {
  for (const lesson of lessonsOf(language)) {
    if (opened.has(lesson.id)) continue;
    const ids = lesson.blocks.flatMap((b) => (b.kind === "vocab_intro" ? b.itemIds : []));
    if (ids.length > 0) return { lesson: pickText(lesson.title, locale), words: ids.slice(0, 4).map((id) => catalog.item(id)!.text) };
  }
  return null;
}

/** Marca os caracteres que alguma aula aberta já apresentou. */
export function withOpened(language: Language, chars: ScriptChar[], opened: ReadonlySet<string>): LibraryChar[] {
  const shown = introduced(language, opened, "character_intro");
  return chars.map((c) => ({ ...c, opened: shown.has(c.itemId) }));
}

/** Palavras já apresentadas, para reconhecer sílabas em palavras de verdade. */
export function seenWords(language: Language, opened: ReadonlySet<string>, locale: InstructionLocale): LibraryWord[] {
  return [...introduced(language, opened, "vocab_intro")].map((id) => {
    const item = catalog.item(id)!;
    return { text: item.text, meaning: pickText(item.meaning, locale) };
  });
}

function introduced(language: Language, opened: ReadonlySet<string>, kind: "character_intro" | "vocab_intro"): Set<string> {
  return new Set(lessonsOf(language).filter((l) => opened.has(l.id)).flatMap((l) => l.blocks.flatMap((b) => (b.kind === kind ? b.itemIds : []))));
}

export async function loadLibraryVocab(db: SupabaseClient, language: Language, locale: InstructionLocale) {
  const [entries, progress] = await Promise.all([loadVocab(db, language, locale), getProgress()]);
  const opened = new Set(progress.keys());
  return { entries: withLessons(language, entries, opened, locale), next: nextWords(language, opened, locale) };
}

export async function loadLibraryScript(db: SupabaseClient, language: Language, locale: InstructionLocale) {
  const [chars, progress] = await Promise.all([loadScript(db, language, locale), getProgress()]);
  const opened = new Set(progress.keys());
  return { chars: withOpened(language, chars, opened), words: language === "ko" ? seenWords(language, opened, locale) : [] };
}
