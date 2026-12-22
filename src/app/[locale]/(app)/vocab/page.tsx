import { getMessages } from "@/server/i18n/messages";
import { localeRedirect } from "@/server/i18n/locale";
import { Suspense } from "react";
import { createSupabaseServerClient, getCurrentUserId } from "@/server/db/supabase-server";
import { getActiveLearning } from "@/server/learning/dashboard";
import { loadLibraryVocab } from "@/server/learning/library";
import { LanguageSwitcher } from "@/components/nav/language-switcher";
import { VocabBrowser } from "@/components/library/vocab-browser";
import { getInstructionLocale } from "@/server/i18n/instruction";

export async function generateMetadata() {
  const t = await getMessages();
  return { title: t.meta.vocab };
}

async function Vocab() {
  const userId = await getCurrentUserId();
  const db = await createSupabaseServerClient();
  if (!userId || !db) return localeRedirect("/login");
  const learning = await getActiveLearning(db);
  if (!learning) return localeRedirect("/onboarding");
  const language = learning.active.language;
  const { entries, next } = await loadLibraryVocab(db, language, await getInstructionLocale());
  return (
    <div data-lang-theme={language} className="flex flex-col gap-5">
      <LanguageSwitcher active={language} languages={learning.languages} />
      <VocabBrowser key={language} entries={entries} lang={language} next={next} />
    </div>
  );
}

export default async function VocabPage() {
  const t = await getMessages();
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-5 py-8">
      <h1 className="text-h1 font-semibold">{t.vocab.title}</h1>
      <Suspense fallback={<p className="text-ink-muted">{t.common.loading}</p>}>
        <Vocab />
      </Suspense>
    </main>
  );
}
