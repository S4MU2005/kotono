import { getMessages } from "@/server/i18n/messages";
import { localeRedirect } from "@/server/i18n/locale";
import { getInstructionLocale } from "@/server/i18n/instruction";
import { Suspense } from "react";
import { createSupabaseServerClient, getCurrentUserId } from "@/server/db/supabase-server";
import { getActiveLearning, loadDashboard } from "@/server/learning/dashboard";
import { DashboardView } from "@/components/dashboard/dashboard-view";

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
  const d = await loadDashboard(db, language, dailyMinutes, await getInstructionLocale());

  return <DashboardView d={d} t={t} languages={learning.languages} />;
}

export default async function DashboardPage() {
  const t = await getMessages();
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-5 py-8">
      <h1 className="text-h1 font-semibold">{t.dashboard.title}</h1>
      <Suspense fallback={<p className="text-ink-muted">{t.common.loading}</p>}>
        <Dashboard />
      </Suspense>
    </main>
  );
}
