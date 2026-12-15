import { mkdirSync, writeFileSync } from "node:fs";
import { test as setup } from "@playwright/test";
import { signInLearner } from "./learner-account";

/**
 * Entra com a conta de teste (E2E_USER_EMAIL / E2E_USER_PASSWORD no .env.local) e salva a sessão
 * para os testes com login. Antes, apaga o progresso dessa conta para cada execução começar igual.
 * Sem as variáveis, grava uma sessão vazia e os testes com login são pulados.
 */
export const LEARNER_STATE = "tests/e2e/.auth/learner.json";

setup("sessão do aluno de teste", async () => {
  mkdirSync("tests/e2e/.auth", { recursive: true });
  const learner = await signInLearner();
  if (!learner) {
    writeFileSync(LEARNER_STATE, JSON.stringify({ cookies: [], origins: [] }));
    return;
  }
  const { db, userId, jar } = learner;

  // Começo limpo: o RLS só deixa apagar as linhas do próprio usuário de teste.
  for (const table of ["review_logs", "memory_states", "error_events", "attempts", "lesson_progress", "enrollments", "learning_profiles"]) {
    const { error: delError } = await db.from(table).delete().eq("user_id", userId);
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
