import { createBrowserClient } from "@supabase/ssr";
import { getPublicSupabaseEnv } from "./env";

export function createSupabaseBrowserClient() {
  const env = getPublicSupabaseEnv();
  if (!env) throw new Error("Supabase não configurado.");
  return createBrowserClient(env.url, env.publishableKey);
}
