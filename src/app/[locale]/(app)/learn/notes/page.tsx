import { Suspense } from "react";
import { InstructionProvider } from "@/components/i18n/i18n-provider";
import { LanguageSwitcher } from "@/components/nav/language-switcher";
import { NotesBook } from "@/components/notes/notes-book";
import { NotesSkeleton } from "@/components/notes/notes-skeleton";
import { catalog } from "@/server/content/catalog";
import { createSupabaseServerClient, getCurrentUserId } from "@/server/db/supabase-server";
import { getInstructionLocale } from "@/server/i18n/instruction";
import { localeRedirect } from "@/server/i18n/locale";
import { getMessages } from "@/server/i18n/messages";
import { getActiveLearning } from "@/server/learning/dashboard";
import { openedNotes } from "@/server/learning/notes";
import { getProgress } from "@/server/learning/queries";

export async function generateMetadata() {
  const t = await getMessages();
  return { title: t.today.notesMeta };
}

async function Notes() {
  const userId = await getCurrentUserId();
  const db = await createSupabaseServerClient();
  if (!userId || !db) return localeRedirect("/login");
  const learning = await getActiveLearning(db);
  if (!learning) return localeRedirect("/onboarding");
  const { language } = learning.active;
  const [progress, instruction] = await Promise.all([getProgress(), getInstructionLocale()]);
  return (
    <InstructionProvider locale={instruction}>
      <div className="flex flex-col gap-5">
        <LanguageSwitcher active={language} languages={learning.languages} />
        <NotesBook key={language} lessons={openedNotes(catalog.course(language)!, progress)} lang={language} />
      </div>
    </InstructionProvider>
  );
}

export default async function NotesPage() {
  const t = await getMessages();
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-5 pt-4 pb-14 lg:px-8 lg:pt-10">
      <div className="flex flex-col gap-1">
        <h1 className="text-h1 font-semibold">{t.today.notes}</h1>
        <p className="text-ink-muted">{t.today.notesIntro}</p>
      </div>
      <Suspense fallback={<NotesSkeleton label={t.common.loading} />}>
        <Notes />
      </Suspense>
    </main>
  );
}
