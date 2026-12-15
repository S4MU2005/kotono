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
