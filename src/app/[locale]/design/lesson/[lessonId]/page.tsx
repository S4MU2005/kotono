import { Suspense } from "react";
import { notFound } from "next/navigation";
import { LessonPlayer } from "@/components/lesson/lesson-player";
import { getLessonView } from "@/server/learning/queries";
import { TRACKS, type Track } from "@/modules/content/schema";
import { InstructionProvider } from "@/components/i18n/i18n-provider";

/**
 * Pré-visualização de aula, só em desenvolvimento e sem login. Respostas não são salvas.
 * ?track=travel|culture|study escolhe a trilha; ?explain=en mostra as explicações em inglês.
 */
async function Preview({
  params,
  searchParams,
}: {
  params: Promise<{ lessonId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { lessonId } = await params;
  const query = await searchParams;
  const track: Track = (TRACKS as readonly string[]).includes(query.track as string) ? (query.track as Track) : "culture";
  const explain = query.explain === "en" ? "en" : "pt-BR";
  const view = getLessonView(lessonId, explain, track);
  if (!view) notFound();
  return (
    <InstructionProvider locale={explain}>
      <LessonPlayer lesson={view} startBlock={0} mode="preview" />
    </InstructionProvider>
  );
}

export default function LessonPreviewPage({ params, searchParams }: PageProps<"/[locale]/design/lesson/[lessonId]">) {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <Suspense>
      <Preview params={params} searchParams={searchParams} />
    </Suspense>
  );
}
