import { createSupabaseServerClient, getCurrentUserId } from "@/server/db/supabase-server";
import { readAll } from "@/server/learning/journey";

/** Todas as tabelas com dados do aluno e as colunas que dão uma ordem única a cada uma. */
const TABLES: [table: string, orderBy: string[]][] = [
  ["profiles", ["user_id"]],
  ["learning_profiles", ["language"]],
  ["enrollments", ["language"]],
  ["lesson_progress", ["lesson_id"]],
  ["study_sessions", ["id"]],
  ["attempts", ["id"]],
  ["error_events", ["id"]],
  ["memory_states", ["item_id", "facet"]],
  ["review_logs", ["id"]],
  ["vocab_saves", ["item_id"]],
  ["conversations", ["id"]],
  ["conversation_messages", ["id"]],
];

/** Baixa os dados do aluno em JSON. Usa o cliente dele: o RLS só devolve as próprias linhas. */
export async function GET() {
  const userId = await getCurrentUserId();
  const db = await createSupabaseServerClient();
  if (!userId || !db) return new Response(null, { status: 401 });
  const data: Record<string, unknown> = {};
  for (const [table, orderBy] of TABLES) data[table] = await readAll(db, table, "*", orderBy);
  const exportedAt = new Date().toISOString();
  return new Response(JSON.stringify({ exportedAt, data }, null, 2), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": `attachment; filename="kotono-${exportedAt.slice(0, 10)}.json"`,
      "cache-control": "private, no-store",
    },
  });
}
