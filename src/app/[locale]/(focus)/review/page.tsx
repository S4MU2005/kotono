import { getMessages } from "@/server/i18n/messages";
import { localeRedirect } from "@/server/i18n/locale";
import { Suspense } from "react";
import { createSupabaseServerClient, getCurrentUserId } from "@/server/db/supabase-server";
import { getActiveLearning, getLearningLanguages, loadReviewSession } from "@/server/learning/dashboard";
import { getProgress, isUnlocked } from "@/server/learning/queries";
import { catalog } from "@/server/content/catalog";
import { pickText } from "@/modules/i18n/content";
import type { InstructionLocale } from "@/modules/i18n/locales";
import { planDay } from "@/modules/learning/daily-plan";
import type { NextSteps } from "./nothing-due";
import { ReviewPlayer } from "./review-player";
import { getInstructionLocale } from "@/server/i18n/instruction";
import { InstructionProvider } from "@/components/i18n/i18n-provider";

export async function generateMetadata() {
  const t = await getMessages();
  return { title: t.meta.review };
}

/** A aula em andamento; se não houver, a primeira ainda não feita e já liberada. */
async function nextLesson(language: "ja" | "ko", locale: InstructionLocale, isActive: boolean): Promise<Pick<NextSteps, "lesson" | "hasNotes">> {
  const progress = await getProgress();
  const lessons = catalog.course(language)?.units.flatMap((u) => u.lessons) ?? [];
  const started = lessons.find((l) => progress.get(l.id)?.status === "in_progress");
  const status = (id: string) => progress.get(id)?.status ?? "not_started";
  const lesson = started ?? lessons.find((l) => status(l.id) === "not_started" && isUnlocked(l, progress));
  return {
    lesson: lesson ? { id: lesson.id, title: pickText(lesson.title, locale), started: Boolean(started) } : null,
    // As anotações abrem no idioma ativo: não oferece as de outro idioma.
    hasNotes: isActive && lessons.some((l) => progress.has(l.id)),
  };
}

const NO_STEPS: NextSteps = { practiceCount: 0, lesson: null, hasNotes: false };

async function Review({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const userId = await getCurrentUserId();
  const db = await createSupabaseServerClient();
  if (!userId || !db) return localeRedirect("/login");
  const languages = await getLearningLanguages(db);
  if (languages.length === 0) return localeRedirect("/onboarding");
  const active = (await getActiveLearning(db))?.active.language ?? languages[0].language;
  const wanted = params.lang === "ko" || params.lang === "ja" ? params.lang : active;
  const profile = languages.find((l) => l.language === wanted) ?? languages[0];
  const mode = params.mode === "practice" ? "practice" : "due";
  // Tamanho da sessão: o que cabe no tempo diário (mínimo 5, máximo 30).
  const limit = Math.min(30, Math.max(5, planDay({ dailyMinutes: profile.dailyMinutes, dueReviews: 1000, weakSpots: [] }).reviews.count));
  const instruction = await getInstructionLocale();
  const session = await loadReviewSession(db, profile.language, mode, mode === "practice" ? 8 : limit, profile.track, instruction);
  // Sem nada na sessão, a tela oferece o que dá para estudar agora.
  const next: NextSteps =
    session.exercises.length > 0
      ? NO_STEPS
      : {
          ...(await nextLesson(profile.language, instruction, profile.language === active)),
          practiceCount: mode === "practice" ? 0 : (await loadReviewSession(db, profile.language, "practice", 8, profile.track, instruction)).exercises.length,
        };
  const round = Math.max(0, Math.min(999, Number.parseInt(String(params.round), 10) || 0));
  return (
    <InstructionProvider locale={instruction}>
      <ReviewPlayer key={`${profile.language}-${mode}-${round}`} session={session} next={next} round={round} />
    </InstructionProvider>
  );
}

export default function ReviewPage({ searchParams }: PageProps<"/[locale]/review">) {
  return (
    <Suspense fallback={<p className="px-6 py-12 text-ink-muted">…</p>}>
      <Review searchParams={searchParams} />
    </Suspense>
  );
}
