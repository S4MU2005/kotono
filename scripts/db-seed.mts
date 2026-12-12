// Carrega /content no Supabase com a chave secreta (ignora RLS). Uso: npm run db:seed
import { existsSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { courses } from "../content/index";
import { checkCourse } from "../src/modules/content/check";
import { courseToRows } from "../src/modules/content/to-rows";
import { parseServerSupabaseEnv } from "../src/lib/supabase/env";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const env = parseServerSupabaseEnv(process.env);
if (!env) {
  console.error("Preencha NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY e SUPABASE_SECRET_KEY no .env.local.");
  process.exit(1);
}
const db = createClient(env.url, env.secretKey, { auth: { persistSession: false } });

async function upsert(table: string, rows: object[], onConflict = "id") {
  for (let i = 0; i < rows.length; i += 200) {
    const { error } = await db.from(table).upsert(rows.slice(i, i + 200), { onConflict });
    if (error) throw new Error(`${table}: ${error.message}`);
  }
}

for (const course of courses) {
  const issues = checkCourse(course);
  if (issues.length > 0) {
    console.error(`Conteúdo inválido (${course.language}). Rode npm run content:build para ver os problemas.`);
    process.exit(1);
  }
  const rows = courseToRows(course);
  await upsert("curriculum_versions", [rows.curriculumVersion]);
  await upsert("levels", [rows.level]);
  await upsert("learning_items", rows.items);
  await upsert("units", rows.units);
  await upsert("lessons", rows.lessons);
  await upsert("exercises", rows.exercises);
  await upsert("exercise_answer_keys", rows.answerKeys, "exercise_id");

  // Remove o que saiu do conteúdo (exercícios e aulas desta trilha).
  const lessonIds = rows.lessons.map((l) => l.id);
  const { data: existing, error } = await db.from("exercises").select("id, lesson_id").in("lesson_id", lessonIds);
  if (error) throw new Error(error.message);
  const keep = new Set(rows.exercises.map((e) => e.id));
  const stale = (existing ?? []).filter((e) => !keep.has(e.id)).map((e) => e.id);
  if (stale.length) await db.from("exercises").delete().in("id", stale);

  console.log(`✓ ${course.language}: ${rows.items.length} itens, ${rows.lessons.length} aulas, ${rows.exercises.length} exercícios${stale.length ? `, ${stale.length} removidos` : ""}`);
}
