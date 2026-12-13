"use server";

import { cookies } from "next/headers";
import { actionRedirect } from "@/server/i18n/locale";
import { ACTIVE_LANGUAGE_COOKIE } from "@/server/learning/dashboard";
import { getActionMessages } from "@/server/i18n/messages";
import { z } from "zod";
import { onboardingSchema } from "@/modules/onboarding/schema";
import { gradePlacement, scriptItems, SCRIPT_LESSONS } from "@/modules/onboarding/placement";
import { trackFromGoal } from "@/modules/content/tracks";
import { createMemory, reviewMemory } from "@/modules/learning/memory";
import { catalog } from "@/server/content/catalog";
import { createSupabaseServerClient, getCurrentUserId } from "@/server/db/supabase-server";

type Result = { ok: true } | { ok: false; error: string };

async function context() {
  const userId = await getCurrentUserId();
  const db = await createSupabaseServerClient();
  return userId && db ? { userId, db } : null;
}

const placementInput = z.object({
  language: z.enum(["ja", "ko"]),
  answers: z.record(z.string().max(80), z.string().max(20)),
});

/**
 * Salva o perfil de estudo. Se o nivelamento de escrita foi aprovado, as aulas de escrita
 * ficam "dominadas" e os caracteres entram no FSRS como já conhecidos (nota good).
 */
export async function saveOnboarding(raw: unknown, placementRaw: unknown): Promise<Result> {
  const t = await getActionMessages();
  const parsed = onboardingSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: t.onboarding.errCheck };
  const ctx = await context();
  if (!ctx) return { ok: false, error: t.common.sessionExpired };
  const { userId, db } = ctx;
  const input = parsed.data;

  const profile = await db.from("profiles").upsert({ user_id: userId, timezone: input.timezone, instruction_locale: input.instructionLocale });
  if (profile.error) return { ok: false, error: t.onboarding.errProfile };

  const learning = await db.from("learning_profiles").upsert({
    user_id: userId,
    language: input.language,
    goal: input.goal,
    motivations: input.motivations,
    daily_minutes: input.dailyMinutes,
    self_level: input.selfLevel,
    track: trackFromGoal(input.goal),
  });
  if (learning.error) return { ok: false, error: t.onboarding.errPlan };

  const course = catalog.course(input.language);
  if (!course) return { ok: false, error: t.onboarding.errCourse };
  const enrollment = await db
    .from("enrollments")
    .upsert({ user_id: userId, language: input.language, curriculum_version: `${course.language}-${course.version}` });
  if (enrollment.error) return { ok: false, error: t.onboarding.errEnroll };

  const placement = placementInput.safeParse(placementRaw);
  if (placement.success && placement.data.language === input.language) {
    const result = gradePlacement(course, placement.data.answers);
    await db.from("learning_profiles").update({ placement_result: result }).eq("language", input.language);
    if (result.passed) {
      const now = new Date();
      const nowIso = now.toISOString();
      await db.from("lesson_progress").upsert(
        SCRIPT_LESSONS[input.language].map((lessonId) => ({
          user_id: userId,
          lesson_id: lessonId,
          status: "mastered",
          mastered_by_test: true,
          completed_at: nowIso,
          updated_at: nowIso,
        })),
      );
      const rows = [];
      for (const item of scriptItems(course)) {
        for (const facet of ["reading", "listening", "writing"] as const) {
          const { card } = await reviewMemory(await createMemory(now), "good", now);
          rows.push({ user_id: userId, item_id: item.id, facet, card, due_at: card.dueAt, stability: card.stability, difficulty: card.difficulty, state: String(card.state), updated_at: nowIso });
        }
      }
      await db.from("memory_states").upsert(rows);
    }
  }

  // O idioma que acabou de começar vira o ativo no painel.
  (await cookies()).set(ACTIVE_LANGUAGE_COOKIE, input.language, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax", httpOnly: true });
  return actionRedirect("/dashboard");
}
