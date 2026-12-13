"use server";

import { z } from "zod";
import { catalog } from "@/server/content/catalog";
import { createLearningRepo } from "@/server/db/learning-repo";
import { createSupabaseServerClient, getCurrentUserId } from "@/server/db/supabase-server";
import { processAttempt, processSelfCheck } from "@/server/learning/process-attempt";
import { getStudyStats } from "@/server/learning/queries";
import { getActionMessages } from "@/server/i18n/messages";
import { getActionInstructionLocale } from "@/server/i18n/instruction";
import { evaluateExercise, type Evaluation } from "@/modules/exercises/evaluate";

type Result<T> = { ok: true; data: T } | { ok: false; error: string };

const attemptInput = z.object({
  exerciseId: z.string().max(120),
  answer: z.unknown(),
  timeMs: z.number().int().min(0).max(3_600_000),
  hintsUsed: z.number().int().min(0).max(10),
  attemptNumber: z.number().int().min(1).max(20),
  confidence: z.enum(["sure", "guess"]).optional(),
});

async function context() {
  const userId = await getCurrentUserId();
  const db = await createSupabaseServerClient();
  if (!userId || !db) return null;
  return { userId, db, repo: createLearningRepo(db, userId) };
}

async function friendly(error: unknown): Promise<string> {
  const t = await getActionMessages();
  const message = error instanceof Error ? error.message : String(error);
  if (message.includes("foreign key")) return t.errors.notSeeded;
  console.error("[learning]", message);
  return t.errors.saveFailed;
}

export async function submitAttempt(raw: unknown): Promise<Result<Evaluation>> {
  const parsed = attemptInput.safeParse(raw);
  if (!parsed.success) return { ok: false, error: (await getActionMessages()).errors.invalidAnswer };
  const entry = catalog.exercise(parsed.data.exerciseId);
  if (!entry) return { ok: false, error: (await getActionMessages()).errors.exerciseNotFound };
  const ctx = await context();
  if (!ctx) return { ok: false, error: (await getActionMessages()).common.sessionExpired };
  try {
    const result = await processAttempt(ctx.repo, entry.exercise, parsed.data, new Date(), await getActionInstructionLocale());
    const evaluation: Evaluation = { ...result };
    delete (evaluation as Partial<typeof result>).grade;
    return { ok: true, data: evaluation };
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("Resposta em formato inválido")) {
      return { ok: false, error: (await getActionMessages()).errors.badFormat };
    }
    return { ok: false, error: await friendly(error) };
  }
}

export async function submitSelfCheck(raw: unknown): Promise<Result<null>> {
  const parsed = z.object({ exerciseId: z.string().max(120), matches: z.boolean() }).safeParse(raw);
  if (!parsed.success) return { ok: false, error: (await getActionMessages()).errors.invalidData };
  const entry = catalog.exercise(parsed.data.exerciseId);
  if (!entry) return { ok: false, error: (await getActionMessages()).errors.exerciseNotFound };
  const ctx = await context();
  if (!ctx) return { ok: false, error: (await getActionMessages()).common.sessionExpired };
  try {
    await processSelfCheck(ctx.repo, entry.exercise, parsed.data.matches, new Date());
    return { ok: true, data: null };
  } catch (error) {
    return { ok: false, error: await friendly(error) };
  }
}

const progressInput = z.object({ lessonId: z.string().max(120), blockIndex: z.number().int().min(0).max(200) });

export async function saveLessonProgress(raw: unknown): Promise<Result<null>> {
  const parsed = progressInput.safeParse(raw);
  if (!parsed.success || !catalog.lesson(parsed.data.lessonId)) return { ok: false, error: (await getActionMessages()).errors.invalidLesson };
  const ctx = await context();
  if (!ctx) return { ok: false, error: (await getActionMessages()).common.sessionExpired };
  const { data: current } = await ctx.db
    .from("lesson_progress")
    .select("status")
    .eq("lesson_id", parsed.data.lessonId)
    .maybeSingle();
  const status = current?.status === "completed" || current?.status === "mastered" ? current.status : "in_progress";
  const { error } = await ctx.db.from("lesson_progress").upsert({
    user_id: ctx.userId,
    lesson_id: parsed.data.lessonId,
    status,
    current_block: parsed.data.blockIndex,
    updated_at: new Date().toISOString(),
  });
  return error ? { ok: false, error: await friendly(error) } : { ok: true, data: null };
}

export type CompletionStats = { dayStreak: number; dueByTomorrow: number };

export async function completeLesson(raw: unknown): Promise<Result<CompletionStats>> {
  const parsed = z.object({ lessonId: z.string().max(120) }).safeParse(raw);
  if (!parsed.success || !catalog.lesson(parsed.data.lessonId)) return { ok: false, error: (await getActionMessages()).errors.invalidLesson };
  const ctx = await context();
  if (!ctx) return { ok: false, error: (await getActionMessages()).common.sessionExpired };
  const now = new Date().toISOString();
  const { error } = await ctx.db.from("lesson_progress").upsert({
    user_id: ctx.userId,
    lesson_id: parsed.data.lessonId,
    status: "completed",
    current_block: 0,
    completed_at: now,
    updated_at: now,
  });
  if (error) return { ok: false, error: await friendly(error) };
  const stats = await getStudyStats(ctx.db);
  return { ok: true, data: { dayStreak: stats.dayStreak, dueByTomorrow: stats.dueByTomorrow } };
}

/** Só em desenvolvimento: corrige sem login e sem salvar (página /design/lesson). */
export async function previewAttempt(raw: unknown): Promise<Result<Evaluation>> {
  if (process.env.NODE_ENV === "production") return { ok: false, error: (await getActionMessages()).errors.invalidData };
  const parsed = attemptInput.safeParse(raw);
  if (!parsed.success) return { ok: false, error: (await getActionMessages()).errors.invalidAnswer };
  const entry = catalog.exercise(parsed.data.exerciseId);
  if (!entry) return { ok: false, error: (await getActionMessages()).errors.exerciseNotFound };
  try {
    return { ok: true, data: evaluateExercise(entry.exercise, parsed.data.answer, await getActionInstructionLocale()) };
  } catch {
    return { ok: false, error: (await getActionMessages()).errors.badFormat };
  }
}
