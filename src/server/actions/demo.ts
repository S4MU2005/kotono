"use server";

import { z } from "zod";
import { DEMO_EXERCISE_IDS } from "@/components/landing/material";
import { DEFAULT_INSTRUCTION, UI_LOCALES } from "@/modules/i18n/locales";
import { gradeDemoAnswer, type DemoResult } from "@/server/content/demo";

const demoInput = z.object({
  exerciseId: z.enum(DEMO_EXERCISE_IDS),
  optionId: z.string().min(1).max(80),
  locale: z.enum(UI_LOCALES),
});

/** Corrige um exercício da página inicial. Aberta a visitantes: não lê sessão, não grava nada. */
export async function gradeDemo(raw: unknown): Promise<{ ok: true; data: DemoResult } | { ok: false }> {
  const parsed = demoInput.safeParse(raw);
  if (!parsed.success) return { ok: false };
  const { exerciseId, optionId, locale } = parsed.data;
  const data = gradeDemoAnswer(exerciseId, optionId, DEFAULT_INSTRUCTION[locale]);
  return data ? { ok: true, data } : { ok: false };
}
