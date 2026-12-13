import { mkdirSync, writeFileSync } from "node:fs";
import { createServerClient } from "@supabase/ssr";
import { test as setup } from "@playwright/test";

/**
 * Entra com a conta de teste (E2E_USER_EMAIL / E2E_USER_PASSWORD no .env.local) e salva a sessão
 * para os testes com login. Antes, apaga o progresso dessa conta para cada execução começar igual.
 * Sem as variáveis, grava uma sessão vazia e os testes com login são pulados.
 */
export const LEARNER_STATE = "tests/e2e/.auth/learner.json";

setup("sessão do aluno de teste", async () => {
  mkdirSync("tests/e2e/.auth", { recursive: true });
  const email = process.env.E2E_USER_EMAIL;
  const password = process.env.E2E_USER_PASSWORD;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!email || !password || !url || !key) {
    writeFileSync(LEARNER_STATE, JSON.stringify({ cookies: [], origins: [] }));
    return;
  }

  const jar = new Map<string, string>();
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => [...jar].map(([name, value]) => ({ name, value })),
      setAll: (cookies) => cookies.forEach(({ name, value }) => (value ? jar.set(name, value) : jar.delete(name))),
    },
  });
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) throw new Error(`Login do usuário de teste falhou: ${error?.message}`);

  // Começo limpo: o RLS só deixa apagar as linhas do próprio usuário de teste.
  for (const table of ["review_logs", "memory_states", "error_events", "attempts", "lesson_progress", "enrollments", "learning_profiles"]) {
    const { error: delError } = await supabase.from(table).delete().eq("user_id", data.user.id);
    if (delError) throw new Error(`Limpeza de ${table} falhou: ${delError.message}`);
  }

  const cookies = [...jar].map(([name, value]) => ({
    name,
    value,
    domain: "localhost",
    path: "/",
    expires: Math.floor(Date.now() / 1000) + 3600,
    httpOnly: false,
    secure: false,
    sameSite: "Lax" as const,
  }));
  writeFileSync(LEARNER_STATE, JSON.stringify({ cookies, origins: [] }));
});
