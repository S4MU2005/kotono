"use server";

import { cookies } from "next/headers";
import { z } from "zod";
import { ACTIVE_LANGUAGE_COOKIE } from "@/server/learning/dashboard";

/** Troca o idioma ativo do painel, vocabulário, escrita e revisões (lembrado por 1 ano). */
export async function setActiveLanguage(raw: unknown) {
  const parsed = z.enum(["ja", "ko"]).safeParse(raw);
  if (!parsed.success) return { ok: false as const };
  (await cookies()).set(ACTIVE_LANGUAGE_COOKIE, parsed.data, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax", httpOnly: true });
  return { ok: true as const };
}
