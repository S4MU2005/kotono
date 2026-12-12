import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createSupabaseServerClient, getCurrentUserId } from "@/server/db/supabase-server";
import { getLearningLanguages, loadScript } from "@/server/learning/dashboard";
import { ScriptTable } from "./script-table";

export const metadata = { title: "Escrita — Kotono" };

async function Writing() {
  const userId = await getCurrentUserId();
  const db = await createSupabaseServerClient();
  if (!userId || !db) redirect("/login");
  const languages = await getLearningLanguages(db);
  if (languages.length === 0) redirect("/onboarding");
  const language = languages[0].language;
  const chars = await loadScript(db, language);
  return (
    <div data-lang-theme={language} className="flex flex-col gap-4">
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
