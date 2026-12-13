import { localeRedirect } from "@/server/i18n/locale";
import { LocalLink as Link } from "@/components/nav/local-link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { LessonPlayer } from "@/components/lesson/lesson-player";
import { catalog } from "@/server/content/catalog";
import { getCurrentUserId } from "@/server/db/supabase-server";
import { getLessonView, getProgress, isUnlocked } from "@/server/learning/queries";

async function Lesson({ params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = await params;
  const entry = catalog.lesson(lessonId);
  const view = getLessonView(lessonId);
  if (!entry || !view) notFound();

  const userId = await getCurrentUserId();
  if (!userId) return localeRedirect("/login");
  const progress = await getProgress();
  const own = progress.get(lessonId);
  if (!own && !isUnlocked(entry.lesson, progress)) {
    return (
      <main className="mx-auto flex max-w-xl flex-col gap-4 px-6 py-16">
        <h1 className="text-h1 font-semibold">{view.title}</h1>
        <p>Esta aula abre quando você concluir a anterior.</p>
        <Link href="/learn" className="text-ai underline-offset-4 hover:underline">Voltar para a trilha</Link>
      </main>
    );
  }
  const startBlock = own?.status === "in_progress" ? own.currentBlock : 0;
  const completed = [...progress].filter(([, p]) => p.status === "completed" || p.status === "mastered").map(([id]) => id);
  return <LessonPlayer lesson={view} startBlock={startBlock} completedLessonIds={completed} />;
}

export default function LessonPage({ params }: PageProps<"/[locale]/learn/[lessonId]">) {
  return (
    <Suspense fallback={<p className="px-6 py-12 text-ink-muted">Carregando aula…</p>}>
      <Lesson params={params} />
    </Suspense>
  );
}
