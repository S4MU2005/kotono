import { localeRedirect } from "@/server/i18n/locale";
import { LocalLink as Link } from "@/components/nav/local-link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { LessonPlayer } from "@/components/lesson/lesson-player";
import { catalog } from "@/server/content/catalog";
import { getCurrentUserId } from "@/server/db/supabase-server";
import { getLessonView, getProgress, isUnlocked } from "@/server/learning/queries";
import { getInstructionLocale } from "@/server/i18n/instruction";
import { getMessages } from "@/server/i18n/messages";
import { InstructionProvider } from "@/components/i18n/i18n-provider";

async function Lesson({ params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = await params;
  const entry = catalog.lesson(lessonId);
  const instruction = await getInstructionLocale();
  const t = await getMessages();
  const view = getLessonView(lessonId, instruction);
  if (!entry || !view) notFound();

  const userId = await getCurrentUserId();
  if (!userId) return localeRedirect("/login");
  const progress = await getProgress();
  const own = progress.get(lessonId);
  if (!own && !isUnlocked(entry.lesson, progress)) {
    return (
      <main className="mx-auto flex max-w-xl flex-col gap-4 px-6 py-16">
        <h1 className="text-h1 font-semibold">{view.title}</h1>
        <p>{t.path.lockedLesson}</p>
        <Link href="/learn" className="text-ai underline-offset-4 hover:underline">{t.path.backToPath}</Link>
      </main>
    );
  }
  const startBlock = own?.status === "in_progress" ? own.currentBlock : 0;
  const completed = [...progress].filter(([, p]) => p.status === "completed" || p.status === "mastered").map(([id]) => id);
  return (
    <InstructionProvider locale={instruction}>
      <LessonPlayer lesson={view} startBlock={startBlock} completedLessonIds={completed} />
    </InstructionProvider>
  );
}

export default function LessonPage({ params }: PageProps<"/[locale]/learn/[lessonId]">) {
  return (
    <Suspense fallback={<p className="px-6 py-12 text-ink-muted">…</p>}>
      <Lesson params={params} />
    </Suspense>
  );
}
