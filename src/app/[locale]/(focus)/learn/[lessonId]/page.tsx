import { localeRedirect } from "@/server/i18n/locale";
import { LocalLink as Link } from "@/components/nav/local-link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { LessonPlayer } from "@/components/lesson/lesson-player";
import { catalog } from "@/server/content/catalog";
import { createSupabaseServerClient, getCurrentUserId } from "@/server/db/supabase-server";
import { getLearningLanguages } from "@/server/learning/dashboard";
import { getLessonView, getProgress, isStamped, isUnlocked } from "@/server/learning/queries";
import { getInstructionLocale } from "@/server/i18n/instruction";
import { getMessages } from "@/server/i18n/messages";
import { InstructionProvider } from "@/components/i18n/i18n-provider";

async function Lesson({ params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = await params;
  const entry = catalog.lesson(lessonId);
  if (!entry) notFound();

  const userId = await getCurrentUserId();
  const db = await createSupabaseServerClient();
  if (!userId || !db) return localeRedirect("/login");
  const instruction = await getInstructionLocale();
  const t = await getMessages();
  const track = (await getLearningLanguages(db)).find((l) => l.language === entry.course.language)?.track ?? "culture";
  const view = getLessonView(lessonId, instruction, track);
  if (!view) notFound();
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
  // Missão sem rodada iniciada (progresso antigo) recomeça da abertura, que é onde a rodada é criada.
  const resumable = own?.status === "in_progress" && (!entry.lesson.isAssessment || own.mission);
  const startBlock = resumable ? own.currentBlock : 0;
  const completed = entry.unit.lessons.filter((l) => isStamped(l, progress)).map((l) => l.id);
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
