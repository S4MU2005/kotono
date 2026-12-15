"use server";

import { cookies } from "next/headers";
import { z } from "zod";
import { TRACKS } from "@/modules/content/schema";
import { DAILY_MINUTES } from "@/modules/onboarding/schema";
import { ACTIVE_LANGUAGE_COOKIE } from "@/server/learning/dashboard";
import { createSupabaseServerClient, getCurrentUserId } from "@/server/db/supabase-server";

/** Troca o idioma ativo do painel, vocabulário, escrita e revisões (lembrado por 1 ano). */
export async function setActiveLanguage(raw: unknown) {
  const parsed = z.enum(["ja", "ko"]).safeParse(raw);
  if (!parsed.success) return { ok: false as const };
  (await cookies()).set(ACTIVE_LANGUAGE_COOKIE, parsed.data, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax", httpOnly: true });
  return { ok: true as const };
}

/** Idioma das explicações (gramática, feedback, traduções), salvo no perfil. */
export async function setInstructionLocale(raw: unknown) {
  const parsed = z.enum(["pt-BR", "en"]).safeParse(raw);
  if (!parsed.success) return { ok: false as const };
  const userId = await getCurrentUserId();
  const db = await createSupabaseServerClient();
  if (!userId || !db) return { ok: false as const };
  const { error } = await db.from("profiles").upsert({ user_id: userId, instruction_locale: parsed.data });
  return { ok: !error };
}

/** Trilha do aluno num idioma (viagem, cultura e amizades, estudos e exames). */
export async function setTrack(raw: unknown) {
  const parsed = z.object({ language: z.enum(["ja", "ko"]), track: z.enum(TRACKS) }).safeParse(raw);
  if (!parsed.success) return { ok: false as const };
  const userId = await getCurrentUserId();
  const db = await createSupabaseServerClient();
  if (!userId || !db) return { ok: false as const };
  const { error } = await db.from("learning_profiles").update({ track: parsed.data.track }).eq("language", parsed.data.language);
  return { ok: !error };
}

/** Minutos de estudo por dia num idioma: definem o tamanho do plano do dia e da revisão. */
export async function setDailyMinutes(raw: unknown) {
  const parsed = z.object({ language: z.enum(["ja", "ko"]), minutes: z.number().refine((n) => (DAILY_MINUTES as readonly number[]).includes(n)) }).safeParse(raw);
  if (!parsed.success) return { ok: false as const };
  const userId = await getCurrentUserId();
  const db = await createSupabaseServerClient();
  if (!userId || !db) return { ok: false as const };
  const { error } = await db.from("learning_profiles").update({ daily_minutes: parsed.data.minutes }).eq("language", parsed.data.language);
  return { ok: !error };
}
