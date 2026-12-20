import { getMessages } from "@/server/i18n/messages";
import { localeRedirect } from "@/server/i18n/locale";
import { Suspense } from "react";
import { catalog } from "@/server/content/catalog";
import { getProgress } from "@/server/learning/queries";
import { buildPath } from "@/server/learning/path";
import { PathView } from "@/components/learn/path-view";
import { createSupabaseServerClient, getCurrentUserId } from "@/server/db/supabase-server";
import { getLearningLanguages } from "@/server/learning/dashboard";
import { masteredLessonIds } from "@/server/learning/journey";
import { getInstructionLocale } from "@/server/i18n/instruction";

export async function generateMetadata() {
  const t = await getMessages();
  return { title: t.meta.path };
}

async function Path() {
  const t = await getMessages();
  const inst = await getInstructionLocale();
  const userId = await getCurrentUserId();
  const db = await createSupabaseServerClient();
  if (!userId || !db) return localeRedirect("/login");
  const languages = await getLearningLanguages(db);
  if (languages.length === 0) return localeRedirect("/onboarding");
  const [progress, mastered] = await Promise.all([getProgress(), masteredLessonIds(db)]);
  // Idiomas do aluno primeiro, na ordem em que ele começou.
  const order = (lang: string) => {
    const i = languages.findIndex((l) => l.language === lang);
    return i === -1 ? 99 : i;
  };
  const courses = [...catalog.courses()].sort((a, b) => order(a.language) - order(b.language));
  return <PathView courses={buildPath(courses, progress, mastered, inst)} t={t} />;
}

export default async function LearnPage() {
  const t = await getMessages();
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 py-12">
      <h1 className="text-h1 font-semibold">{t.path.title}</h1>
      <Suspense fallback={<p className="text-ink-muted">{t.common.loading}</p>}>
        <Path />
      </Suspense>
    </main>
  );
}
