import { getMessages } from "@/server/i18n/messages";
import { localeRedirect } from "@/server/i18n/locale";
import { Suspense } from "react";
import { createSupabaseServerClient, getCurrentUserId } from "@/server/db/supabase-server";
import { getActiveLearning, loadVocab } from "@/server/learning/dashboard";
import { LanguageSwitcher } from "@/components/nav/language-switcher";
import { getInstructionLocale } from "@/server/i18n/instruction";
import { VocabList } from "./vocab-list";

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
  const switcher = <LanguageSwitcher active={language} languages={learning.languages} />;
  const entries = await loadVocab(db, language, await getInstructionLocale());
  return (
    <div className="flex flex-col gap-4">
      {switcher}
      <VocabList entries={entries} lang={language} />
    </div>
  );
}

export default async function VocabPage() {
  const t = await getMessages();
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-5 py-8">
      <div className="flex flex-col gap-1">
        <h1 className="text-h1 font-semibold">{t.vocab.title}</h1>
        <p className="text-ink-muted">{t.vocab.subtitle}</p>
      </div>
      <Suspense fallback={<p className="text-ink-muted">{t.common.loading}</p>}>
        <Vocab />
      </Suspense>
    </main>
  );
}
