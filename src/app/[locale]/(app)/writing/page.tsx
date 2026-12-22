import { getMessages } from "@/server/i18n/messages";
import { localeRedirect } from "@/server/i18n/locale";
import { Suspense } from "react";
import { createSupabaseServerClient, getCurrentUserId } from "@/server/db/supabase-server";
import { getActiveLearning } from "@/server/learning/dashboard";
import { loadLibraryScript } from "@/server/learning/library";
import { LanguageSwitcher } from "@/components/nav/language-switcher";
import { WritingDesk } from "@/components/library/writing-desk";
import { getInstructionLocale } from "@/server/i18n/instruction";

export async function generateMetadata() {
  const t = await getMessages();
  return { title: t.meta.writing };
}

async function Writing() {
  const userId = await getCurrentUserId();
  const db = await createSupabaseServerClient();
  if (!userId || !db) return localeRedirect("/login");
  const learning = await getActiveLearning(db);
  if (!learning) return localeRedirect("/onboarding");
  const language = learning.active.language;
  const { chars, words } = await loadLibraryScript(db, language, await getInstructionLocale());
  return (
    <div data-lang-theme={language} className="flex flex-col gap-5">
      <LanguageSwitcher active={language} languages={learning.languages} />
      <WritingDesk key={language} chars={chars} words={words} lang={language} />
    </div>
  );
}

export default async function WritingPage() {
  const t = await getMessages();
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-5 py-8">
      <h1 className="text-h1 font-semibold">{t.writing.title}</h1>
      <Suspense fallback={<p className="text-ink-muted">{t.common.loading}</p>}>
        <Writing />
      </Suspense>
    </main>
  );
}
