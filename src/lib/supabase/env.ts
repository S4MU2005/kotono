import { z } from "zod";

type EnvSource = Record<string, string | undefined>;

const publicSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
});

const serverSchema = publicSchema.extend({
  SUPABASE_SECRET_KEY: z.string().min(1),
});

export type PublicSupabaseEnv = { url: string; publishableKey: string };
export type ServerSupabaseEnv = PublicSupabaseEnv & { secretKey: string };

/** Variáveis públicas do Supabase, ou null se o projeto ainda não foi configurado. */
export function parsePublicSupabaseEnv(env: EnvSource): PublicSupabaseEnv | null {
  const parsed = publicSchema.safeParse(env);
  if (!parsed.success) return null;
  return {
    url: parsed.data.NEXT_PUBLIC_SUPABASE_URL,
    publishableKey: parsed.data.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  };
}

/** Variáveis de servidor (inclui a chave secreta). Use só em código com `server-only`. */
export function parseServerSupabaseEnv(env: EnvSource): ServerSupabaseEnv | null {
  const parsed = serverSchema.safeParse(env);
  if (!parsed.success) return null;
  return {
    url: parsed.data.NEXT_PUBLIC_SUPABASE_URL,
    publishableKey: parsed.data.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    secretKey: parsed.data.SUPABASE_SECRET_KEY,
  };
}

/**
 * Leitura explícita: o Next só embute no cliente variáveis NEXT_PUBLIC_ escritas por extenso.
 */
export function getPublicSupabaseEnv(): PublicSupabaseEnv | null {
  return parsePublicSupabaseEnv({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  });
}
