import { Suspense } from "react";
import { LocalLink } from "@/components/nav/local-link";
import { practice } from "@/modules/i18n/messages/areas/practice";
import { TodaySkeleton, TodayView } from "@/components/dashboard/today-view";
import { LanguageSwitcher } from "@/components/nav/language-switcher";
import { createSupabaseServerClient, getCurrentUserId } from "@/server/db/supabase-server";
import { getInstructionLocale } from "@/server/i18n/instruction";
import { getUiLocale, localeRedirect } from "@/server/i18n/locale";
import { getMessages } from "@/server/i18n/messages";
import { getActiveLearning, loadDashboard } from "@/server/learning/dashboard";

export async function generateMetadata() {
  const t = await getMessages();
  return { title: t.meta.today };
}

async function Dashboard() {
  const t = await getMessages();
  const userId = await getCurrentUserId();
  const db = await createSupabaseServerClient();
  if (!userId || !db) return localeRedirect("/login");
  const learning = await getActiveLearning(db);
  if (!learning) return localeRedirect("/onboarding");
  const { language, dailyMinutes } = learning.active;
  const instruction = await getInstructionLocale();
  const d = await loadDashboard(db, language, dailyMinutes, instruction);
  return (
    <div className="flex flex-col gap-5">
      <LanguageSwitcher active={language} languages={learning.languages} />
      <TodayView d={d} t={t} locale={await getUiLocale()} instruction={instruction} />
      <LocalLink className="text-ai underline underline-offset-4 py-3" href="/practice">{practice[await getUiLocale()].today} →</LocalLink>
    </div>
  );
}

export default async function DashboardPage() {
  const t = await getMessages();
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-5 pt-4 pb-12 lg:px-8 lg:pt-10">
      <h1 className="text-h1 font-semibold">{t.dashboard.title}</h1>
      <Suspense fallback={<TodaySkeleton label={t.common.loading} />}>
        <Dashboard />
      </Suspense>
    </main>
  );
}
