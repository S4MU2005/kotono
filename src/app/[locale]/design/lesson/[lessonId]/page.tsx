import { Suspense } from "react";
import { notFound } from "next/navigation";
import { LessonPlayer } from "@/components/lesson/lesson-player";
import { getLessonView } from "@/server/learning/queries";

/** Pré-visualização de aula, só em desenvolvimento e sem login. Respostas não são salvas. */
async function Preview({ params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = await params;
  const view = getLessonView(lessonId);
  if (!view) notFound();
  return <LessonPlayer lesson={view} startBlock={0} mode="preview" />;
}

export default function LessonPreviewPage({ params }: PageProps<"/[locale]/design/lesson/[lessonId]">) {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <Suspense>
      <Preview params={params} />
    </Suspense>
  );
}
