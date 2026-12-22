import { Suspense } from "react";
import { notFound } from "next/navigation";
import { InstructionProvider } from "@/components/i18n/i18n-provider";
import { publicExercise } from "@/modules/exercises/public";
import { catalog } from "@/server/content/catalog";
import { tagContrast, tagLabel } from "@/server/learning/journey";
import type { ReviewSessionData } from "@/server/learning/dashboard";
import { ReviewPlayer } from "../../(focus)/review/review-player";

/**
 * Pré-visualização da revisão, só em desenvolvimento e sem login. Respostas não são salvas.
 * ?state=empty|weak-empty|due|practice · ?lang=ja|ko · ?type=<tipo de exercício> · ?n=<quantos> · ?explain=en
 */
async function Preview({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams;
  const lang = q.lang === "ko" ? "ko" : "ja";
  const explain = q.explain === "en" ? "en" : "pt-BR";
  const practice = q.state === "practice" || q.state === "weak-empty";
  const empty = q.state === "empty" || q.state === "weak-empty";
  const course = catalog.course(lang)!;
  const pool = course.units.flatMap((u) => u.lessons.flatMap((l) => l.exercises)).filter((e) => !e.variantOf && (!q.type || e.type === q.type));
  const count = Math.max(1, Math.min(60, Number(q.n) || 5));
  const exercises = empty ? [] : pool.slice(0, count).map((ex) => publicExercise(ex, { locale: explain }));
  const tag = lang === "ja" ? "particle.wa_ha" : "particle.eun_neun";
  const contrast = tagContrast(tag);
  const session: ReviewSessionData = {
    language: lang,
    mode: practice ? "practice" : "due",
    exercises,
    intros: practice && contrast && exercises[0] ? { [exercises[0].id]: { label: tagLabel(tag, explain), contrast } } : {},
    dueTotal: q.state === "weak-empty" ? 4 : exercises.length,
    nextDueAt: "2030-01-02T21:00:00.000Z",
  };
  const lesson = course.units[0].lessons[3];
  return (
    <InstructionProvider locale={explain}>
      <ReviewPlayer
        key={JSON.stringify(q)}
        session={session}
        next={{ practiceCount: practice ? 0 : 6, lesson: { id: lesson.id, title: lesson.title["pt-BR"], started: false }, hasNotes: true }}
        mode="preview"
      />
    </InstructionProvider>
  );
}

export default function StudyPreviewPage({ searchParams }: PageProps<"/[locale]/design/study">) {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <Suspense>
      <Preview searchParams={searchParams} />
    </Suspense>
  );
}
