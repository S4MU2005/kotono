import "server-only";
import { createClient } from "@supabase/supabase-js";
import { parseServerSupabaseEnv } from "@/lib/supabase/env";

/** Cliente com a chave secreta: ignora RLS. Usar só em operações administrativas no servidor. */
export function createSupabaseAdminClient() {
  const env = parseServerSupabaseEnv(process.env);
  if (!env) return null;
  return createClient(env.url, env.secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
