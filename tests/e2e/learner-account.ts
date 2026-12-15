import { createServerClient } from "@supabase/ssr";

/** Entra com a conta de teste (E2E_USER_EMAIL / E2E_USER_PASSWORD). `null` sem as variáveis. */
export async function signInLearner() {
  const email = process.env.E2E_USER_EMAIL;
  const password = process.env.E2E_USER_PASSWORD;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!email || !password || !url || !key) return null;
  const jar = new Map<string, string>();
  const db = createServerClient(url, key, {
    cookies: {
      getAll: () => [...jar].map(([name, value]) => ({ name, value })),
      setAll: (cookies) => cookies.forEach(({ name, value }) => (value ? jar.set(name, value) : jar.delete(name))),
    },
  });
  const { data, error } = await db.auth.signInWithPassword({ email, password });
  if (error || !data.user) throw new Error(`Login do usuário de teste falhou: ${error?.message}`);
  return { db, userId: data.user.id, jar };
}

/** Marca aulas como concluídas para o teste começar no ponto certo do caminho. */
export async function completeLessons(lessonIds: string[]) {
  const learner = await signInLearner();
  if (!learner) return;
  const now = new Date().toISOString();
  const { error } = await learner.db
    .from("lesson_progress")
    .upsert(lessonIds.map((lesson_id) => ({ user_id: learner.userId, lesson_id, status: "completed", current_block: 0, completed_at: now, updated_at: now })));
  if (error) throw new Error(`Preparação do progresso falhou: ${error.message}`);
}

/** Grava tentativas de dias passados, com ou sem um erro nomeado, para testar o caminho de um erro. */
export async function recordPast(exerciseId: string, daysAgo: number[], tag?: string) {
  const learner = await signInLearner();
  if (!learner) return;
  for (const days of daysAgo) {
    const created_at = new Date(Date.now() - days * 86_400_000).toISOString();
    const { data, error } = await learner.db
      .from("attempts")
      .insert({ user_id: learner.userId, exercise_id: exerciseId, answer: { kind: "text", text: "teste" }, correct: !tag, score: tag ? 0 : 1, time_ms: 1000, created_at })
      .select("id")
      .single();
    if (error) throw new Error(`Tentativa de teste falhou: ${error.message}`);
    if (!tag) continue;
    const { error: e2 } = await learner.db.from("error_events").insert({ user_id: learner.userId, attempt_id: data.id, tag, created_at });
    if (e2) throw new Error(`Erro de teste falhou: ${e2.message}`);
  }
}
