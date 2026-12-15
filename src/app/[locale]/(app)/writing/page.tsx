import { getMessages } from "@/server/i18n/messages";
import { localeRedirect } from "@/server/i18n/locale";
import { Suspense } from "react";
import { createSupabaseServerClient, getCurrentUserId } from "@/server/db/supabase-server";
import { getActiveLearning, loadScript } from "@/server/learning/dashboard";
import { LanguageSwitcher } from "@/components/nav/language-switcher";
import { getInstructionLocale } from "@/server/i18n/instruction";
import { ScriptTable } from "./script-table";

export async function generateMetadata() {
  const t = await getMessages();
  return { title: t.meta.writing };
}

const isKatakana = (text: string) => /^[\u30a1-\u30fc]+$/.test(text);

async function Writing() {
  const userId = await getCurrentUserId();
  const db = await createSupabaseServerClient();
  if (!userId || !db) return localeRedirect("/login");
  const learning = await getActiveLearning(db);
  if (!learning) return localeRedirect("/onboarding");
  const language = learning.active.language;
  const switcher = <LanguageSwitcher active={language} languages={learning.languages} />;
  const t = await getMessages();
  const chars = await loadScript(db, language, await getInstructionLocale());
  return (
    <div data-lang-theme={language} className="flex flex-col gap-4">
      {switcher}
      <p className="text-ink-muted">
        {language === "ja" ? t.writing.jaIntro : t.writing.koIntro} {t.writing.help}
      </p>
      {language === "ja" ? (
        (["hiragana", "katakana"] as const).map((script) => (
          <section key={script} aria-labelledby={script} className="flex flex-col gap-3">
            <h2 id={script} className="text-h2">{t.writing[script]}</h2>
            <ScriptTable chars={chars.filter((c) => (script === "katakana") === isKatakana(c.text))} lang={language} />
          </section>
        ))
      ) : (
        <ScriptTable chars={chars} lang={language} />
      )}
    </div>
  );
}

export default async function WritingPage() {
  const t = await getMessages();
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-5 py-8">
      <h1 className="text-h1 font-semibold">{t.writing.title}</h1>
      <Suspense fallback={<p className="text-ink-muted">{t.common.loading}</p>}>
        <Writing />
      </Suspense>
    </main>
  );
}
