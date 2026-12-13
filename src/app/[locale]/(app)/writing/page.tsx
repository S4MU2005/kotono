import { localeRedirect } from "@/server/i18n/locale";
import { Suspense } from "react";
import { createSupabaseServerClient, getCurrentUserId } from "@/server/db/supabase-server";
import { getActiveLearning, loadScript } from "@/server/learning/dashboard";
import { LanguageSwitcher } from "@/components/nav/language-switcher";
import { ScriptTable } from "./script-table";

export const metadata = { title: "Escrita — Kotono" };

async function Writing() {
  const userId = await getCurrentUserId();
  const db = await createSupabaseServerClient();
  if (!userId || !db) return localeRedirect("/login");
  const learning = await getActiveLearning(db);
  if (!learning) return localeRedirect("/onboarding");
  const language = learning.active.language;
  const switcher = <LanguageSwitcher active={language} languages={learning.languages} />;
  const chars = await loadScript(db, language);
  return (
    <div data-lang-theme={language} className="flex flex-col gap-4">
      {switcher}
      <p className="text-ink-muted">
        {language === "ja" ? "Hiragana da unidade 1 (com dakuten)." : "Jamo do Hangul: vogais e consoantes."} Toque num caractere para ouvir e ver a dica.
        O ponto verde marca o que você já domina na leitura.
      </p>
      <ScriptTable chars={chars} lang={language} />
    </div>
  );
}

export default function WritingPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-5 py-8">
      <h1 className="text-h1 font-semibold">Escrita</h1>
      <Suspense fallback={<p className="text-ink-muted">Carregando…</p>}>
        <Writing />
      </Suspense>
    </main>
  );
}
