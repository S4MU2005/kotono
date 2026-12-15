import { getMessages } from "@/server/i18n/messages";
import { localeRedirect } from "@/server/i18n/locale";
import { Suspense } from "react";
import { createSupabaseServerClient, getCurrentUserId } from "@/server/db/supabase-server";
import { getActiveLearning, getLearningLanguages, loadReviewSession } from "@/server/learning/dashboard";
import { planDay } from "@/modules/learning/daily-plan";
import { ReviewPlayer } from "./review-player";
import { getInstructionLocale } from "@/server/i18n/instruction";
import { InstructionProvider } from "@/components/i18n/i18n-provider";

export async function generateMetadata() {
  const t = await getMessages();
  return { title: t.meta.review };
}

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
  return (
    <InstructionProvider locale={instruction}>
      <ReviewPlayer session={session} />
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
