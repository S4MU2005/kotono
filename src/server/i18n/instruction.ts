import "server-only";
import { cache } from "react";
import { DEFAULT_INSTRUCTION, type InstructionLocale } from "@/modules/i18n/locales";
import { createSupabaseServerClient } from "@/server/db/supabase-server";
import { getUiLocale, getUiLocaleFromCookie } from "./locale";

async function fromProfile(): Promise<InstructionLocale | null> {
  const db = await createSupabaseServerClient();
  if (!db) return null;
  const { data } = await db.from("profiles").select("instruction_locale").maybeSingle();
  const value = data?.instruction_locale;
  return value === "pt-BR" || value === "en" ? value : null;
}

/** Idioma das explicações em Server Components: o do perfil; se não houver, o da interface. */
export const getInstructionLocale = cache(async (): Promise<InstructionLocale> => {
  return (await fromProfile()) ?? DEFAULT_INSTRUCTION[await getUiLocale()];
});

/** Idioma das explicações em Server Actions. */
export async function getActionInstructionLocale(): Promise<InstructionLocale> {
  return (await fromProfile()) ?? DEFAULT_INSTRUCTION[await getUiLocaleFromCookie()];
}
