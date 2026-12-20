import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AppNav } from "@/components/nav/app-nav";
import { PathView } from "@/components/learn/path-view";
import { catalog } from "@/server/content/catalog";
import { getMessages } from "@/server/i18n/messages";
import { buildPath } from "@/server/learning/path";
import { sampleProgress } from "../sample";

/** Pré-visualização da trilha com um aluno de exemplo (só em desenvolvimento). ?done=5 */
async function Preview({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const done = Math.max(0, Math.min(40, Number(query.done ?? 3) || 0));
  const t = await getMessages();
  const progress = new Map([...sampleProgress("ja", done), ...sampleProgress("ko", 1)]);
  return (
    <div className="flex min-h-full flex-1">
      <AppNav />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 py-12 pb-24 lg:pb-12">
        <h1 className="text-h1 font-semibold">{t.path.title}</h1>
        <PathView courses={buildPath(catalog.courses(), progress, new Set(), "pt-BR")} t={t} />
      </main>
    </div>
  );
}

export default function LearnPreview(props: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <Suspense>
      <Preview {...props} />
    </Suspense>
  );
}
