import { Suspense } from "react";
import { notFound } from "next/navigation";
import { VocabBrowser } from "@/components/library/vocab-browser";
import { WritingDesk } from "@/components/library/writing-desk";
import { AppShell } from "@/components/nav/app-shell";
import { pickText } from "@/modules/i18n/content";
import { signOut } from "@/server/actions/auth";
import { catalog } from "@/server/content/catalog";
import { getUiLocale } from "@/server/i18n/locale";
import { getMessages } from "@/server/i18n/messages";
import type { ScriptChar, VocabEntry } from "@/server/learning/dashboard";
import { nextWords, seenWords, withLessons, withOpened } from "@/server/learning/library";

/** Aulas abertas em cada cenário. */
const OPENED = { empty: 0, start: 1, half: 7, full: 99 } as const;
const DATES = ["2026-01-05T12:00:00.000Z", "2099-03-02T12:00:00.000Z", "2099-03-20T12:00:00.000Z"];

/**
 * Pré-visualização de Vocabulário e Escrita, só em desenvolvimento, com status de exemplo.
 * ?screen=writing|vocab&lang=ja|ko&progress=empty|start|half|full
 */
async function Preview({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const language = query.lang === "ko" ? "ko" : "ja";
  const amount = OPENED[query.progress as keyof typeof OPENED] ?? OPENED.half;
  const locale = (await getUiLocale()) === "en" ? "en" : "pt-BR";
  const t = await getMessages();
  const course = catalog.course(language)!;
  const lessons = course.units.flatMap((u) => u.lessons).slice(0, amount);
  const opened = new Set(lessons.map((l) => l.id));
  const practised = new Set(lessons.flatMap((l) => l.exercises.flatMap((e) => e.targets.map((x) => x.itemId))));
  const status = (i: number) => (i % 3 === 0 ? ("known" as const) : ("learning" as const));

  if (query.screen === "vocab") {
    const entries: VocabEntry[] = course.items.filter((i) => practised.has(i.id)).map((item, i) => ({
      itemId: item.id,
      text: item.text,
      reading: item.reading,
      romanization: item.romanization,
      meaning: pickText(item.meaning, locale),
      register: item.register,
      kind: item.kind,
      status: status(i),
      nextDueAt: DATES[i % 3],
      facets: item.facets.map((facet, f) => ({ facet, status: status(i) === "known" || f === 0 ? "known" : "learning" })),
    }));
    return (
      <main data-lang-theme={language} className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-5 py-8">
        <h1 className="text-h1 font-semibold">{t.vocab.title}</h1>
        <VocabBrowser entries={withLessons(language, entries, opened, locale)} lang={language} next={nextWords(language, opened, locale)} />
      </main>
    );
  }
  const chars: ScriptChar[] = course.items.filter((i) => i.kind === "kana" || i.kind === "jamo").map((item, i) => ({
    itemId: item.id,
    text: item.text,
    romanization: item.romanization,
    mnemonic: item.mnemonic ? pickText(item.mnemonic, locale) : undefined,
    status: practised.has(item.id) && i % 5 !== 4 ? status(i) : "new",
  }));
  return (
    <main data-lang-theme={language} className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-5 py-8">
      <h1 className="text-h1 font-semibold">{t.writing.title}</h1>
      <WritingDesk chars={withOpened(language, chars, opened)} words={seenWords(language, opened, locale)} lang={language} />
    </main>
  );
}

export default async function LibraryPreview({ searchParams }: PageProps<"/[locale]/design/library">) {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <AppShell t={await getMessages()} signOut={signOut} language={null}>
      <Suspense>
        <Preview searchParams={searchParams} />
      </Suspense>
    </AppShell>
  );
}
