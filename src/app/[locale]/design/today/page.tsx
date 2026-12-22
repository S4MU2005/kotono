import { Suspense } from "react";
import { notFound } from "next/navigation";
import { TodaySkeleton, TodayView } from "@/components/dashboard/today-view";
import { InstructionProvider } from "@/components/i18n/i18n-provider";
import { AppShell, StudyLanguage } from "@/components/nav/app-shell";
import { LanguageSwitcher } from "@/components/nav/language-switcher";
import { NotesBook } from "@/components/notes/notes-book";
import { NotesSkeleton } from "@/components/notes/notes-skeleton";
import { PathSkeleton, PathView } from "@/components/path/path-view";
import { signOut } from "@/server/actions/auth";
import { catalog } from "@/server/content/catalog";
import { getUiLocale } from "@/server/i18n/locale";
import { getMessages } from "@/server/i18n/messages";
import { openedNotes } from "@/server/learning/notes";
import { buildPath } from "@/server/learning/path";
import { sampleDashboard, sampleMastered, sampleProgress, STATES, type SampleState } from "./sample";

/**
 * Pré-visualização de Hoje, Trilha e Caderno, só em desenvolvimento e sem login.
 * ?view=today|path|notes · ?state=new|first|mid|reviewed|busy|practice|retry|done · ?lang=ja|ko · ?explain=en · ?loading=1 · ?both=1 (seletor de idioma)
 */
async function Preview({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams;
  const t = await getMessages();
  const lang = q.lang === "ko" ? "ko" : "ja";
  const state: SampleState = (STATES as readonly string[]).includes(q.state as string) ? (q.state as SampleState) : "mid";
  const explain = q.explain === "en" ? "en" : "pt-BR";
  const progress = sampleProgress(lang, state);
  const course = catalog.course(lang)!;
  const loading = q.loading === "1";
  const screens = {
    today: { title: t.dashboard.title, width: "max-w-5xl", body: loading ? <TodaySkeleton label={t.common.loading} /> : <TodayView d={sampleDashboard(lang, state, explain)} t={t} locale={await getUiLocale()} instruction={explain} /> },
    path: { title: t.path.title, width: "max-w-4xl", body: loading ? <PathSkeleton label={t.common.loading} /> : <PathView path={buildPath(course, progress, sampleMastered(lang, state), explain)} t={t} instruction={explain} /> },
    notes: { title: t.today.notes, width: "max-w-5xl", body: loading ? <NotesSkeleton label={t.common.loading} /> : <NotesBook lessons={openedNotes(course, progress)} lang={lang} /> },
  };
  const screen = screens[q.view === "path" || q.view === "notes" ? q.view : "today"];
  return (
    <InstructionProvider locale={explain}>
      <AppShell t={t} signOut={signOut} language={<StudyLanguage language={lang} t={t} />}>
        <main className={`mx-auto flex w-full ${screen.width} flex-col gap-5 px-5 pt-4 pb-14 lg:px-8 lg:pt-10`}>
          <h1 className="text-h1 font-semibold">{screen.title}</h1>
          {q.both === "1" ? <LanguageSwitcher active={lang} languages={["ja", "ko"]} /> : null}
          {screen.body}
        </main>
      </AppShell>
    </InstructionProvider>
  );
}

export default function TodayPreviewPage({ searchParams }: PageProps<"/[locale]/design/today">) {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <Suspense>
      <Preview searchParams={searchParams} />
    </Suspense>
  );
}
