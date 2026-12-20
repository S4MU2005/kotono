import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AppNav } from "@/components/nav/app-nav";
import { DashboardView } from "@/components/dashboard/dashboard-view";
import { getMessages } from "@/server/i18n/messages";
import { sampleDashboard } from "../sample";

/** Pré-visualização do painel "Hoje" com um aluno de exemplo (só em desenvolvimento). ?lang=ko&done=5 */
async function Preview({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const language = query.lang === "ko" ? "ko" : "ja";
  const done = Math.max(0, Math.min(40, Number(query.done ?? 3) || 0));
  const t = await getMessages();
  return (
    <div className="flex min-h-full flex-1">
      <AppNav />
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-5 py-8 pb-24 lg:pb-8">
        <h1 className="text-h1 font-semibold">{t.dashboard.title}</h1>
        <DashboardView d={sampleDashboard(language, done, "pt-BR")} t={t} languages={["ja", "ko"]} />
      </main>
    </div>
  );
}

export default function DashboardPreview(props: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <Suspense>
      <Preview {...props} />
    </Suspense>
  );
}
