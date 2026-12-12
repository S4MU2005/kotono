import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createSupabaseServerClient, getCurrentUserId } from "@/server/db/supabase-server";
import { getLearningLanguages, loadVocab } from "@/server/learning/dashboard";
import { VocabList } from "./vocab-list";

export const metadata = { title: "Vocabulário — Kotono" };

async function Vocab() {
  const userId = await getCurrentUserId();
  const db = await createSupabaseServerClient();
  if (!userId || !db) redirect("/login");
  const languages = await getLearningLanguages(db);
  if (languages.length === 0) redirect("/onboarding");
  const language = languages[0].language;
  const entries = await loadVocab(db, language);
  return <VocabList entries={entries} lang={language} />;
}

export default function VocabPage() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-5 py-8">
      <div className="flex flex-col gap-1">
        <h1 className="text-h1 font-semibold">Vocabulário</h1>
        <p className="text-ink-muted">Tudo o que você já praticou, com o que domina por habilidade e quando volta para revisão.</p>
      </div>
      <Suspense fallback={<p className="text-ink-muted">Carregando…</p>}>
        <Vocab />
      </Suspense>
    </main>
  );
}
