import { Suspense } from "react";
import { LanguageSwitcher } from "@/components/nav/language-switcher";
import { PathSkeleton, PathView } from "@/components/path/path-view";
import { catalog } from "@/server/content/catalog";
import { createSupabaseServerClient, getCurrentUserId } from "@/server/db/supabase-server";
import { getInstructionLocale } from "@/server/i18n/instruction";
import { localeRedirect } from "@/server/i18n/locale";
import { getMessages } from "@/server/i18n/messages";
import { getActiveLearning } from "@/server/learning/dashboard";
import { masteredLessonIds } from "@/server/learning/journey";
import { buildPath } from "@/server/learning/path";
import { getProgress } from "@/server/learning/queries";

export async function generateMetadata() {
  const t = await getMessages();
  return { title: t.meta.path };
}

async function Path() {
  const t = await getMessages();
  const userId = await getCurrentUserId();
  const db = await createSupabaseServerClient();
  if (!userId || !db) return localeRedirect("/login");
  const learning = await getActiveLearning(db);
  if (!learning) return localeRedirect("/onboarding");
  const { language } = learning.active;
  const [progress, mastered, instruction] = await Promise.all([getProgress(), masteredLessonIds(db), getInstructionLocale()]);
  return (
    <div className="flex flex-col gap-5">
      <LanguageSwitcher active={language} languages={learning.languages} />
      <PathView path={buildPath(catalog.course(language)!, progress, mastered, instruction)} t={t} instruction={instruction} />
    </div>
  );
}

export default async function LearnPage() {
  const t = await getMessages();
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-4 px-5 pt-4 pb-14 lg:px-8 lg:pt-10">
      <h1 className="text-h1 font-semibold">{t.path.title}</h1>
      <Suspense fallback={<PathSkeleton label={t.common.loading} />}>
        <Path />
      </Suspense>
    </main>
  );
}
