// Seed enxuto: só o que o banco precisa para as chaves estrangeiras das tentativas
// (ids, tipos, textos curtos). O conteúdo completo continua no repositório
// (fonte da verdade, lido pelo servidor) e entra inteiro com `npm run db:seed`.
// Uso: npm run content:lean  → imprime os blocos SQL em supabase/seed/lean-*.sql
import { writeFileSync } from "node:fs";
import { courses } from "../content/index";
import { courseToRows } from "../src/modules/content/to-rows";

const all = courses.map(courseToRows);
const Q = "$" + "lean" + "$";

const tables = {
  curriculum_versions: {
    rows: all.map((r) => r.curriculumVersion),
    cols: "id text, language text, version int",
    conflict: "on conflict (id) do nothing",
  },
  levels: {
    rows: all.map((r) => r.level),
    cols: "id text, language text, position int, title jsonb, can_do jsonb",
    conflict: "on conflict (id) do update set title = excluded.title, can_do = excluded.can_do",
  },
  learning_items: {
    rows: all.flatMap((r) =>
      r.items.map((i) => ({
        id: i.id,
        language: i.language,
        kind: i.kind,
        level: i.level,
        fields: { text: i.fields.text },
      })),
    ),
    cols: "id text, language text, kind text, level int, fields jsonb",
    conflict: "on conflict (id) do nothing",
  },
  units: {
    rows: all.flatMap((r) => r.units),
    cols: "id text, level_id text, position int, title jsonb, can_do jsonb, theme text",
    conflict: "on conflict (id) do nothing",
  },
  lessons: {
    rows: all.flatMap((r) =>
      r.lessons.map((l) => ({ id: l.id, unit_id: l.unit_id, position: l.position, version: l.version, can_do: {}, prerequisites: l.prerequisites, blocks: {} })),
    ),
    cols: "id text, unit_id text, position int, version int, can_do jsonb, prerequisites text[], blocks jsonb",
    conflict: "on conflict (id) do nothing",
  },
  exercises: {
    rows: all.flatMap((r) =>
      r.exercises.map((e) => ({ id: e.id, lesson_id: e.lesson_id, position: e.position, type: e.type, payload: {}, targets: [] })),
    ),
    cols: "id text, lesson_id text, position int, type text, payload jsonb, targets jsonb",
    conflict: "on conflict (id) do nothing",
  },
};

const statements = Object.entries(tables).map(([table, t]) => {
  const names = t.cols.split(",").map((c) => c.trim().split(" ")[0]).join(", ");
  return `insert into public.${table} (${names}) select ${names} from jsonb_to_recordset(${Q}${JSON.stringify(t.rows)}${Q}::jsonb) as x(${t.cols}) ${t.conflict};`;
});

writeFileSync("supabase/seed/lean.sql", statements.join("\n") + "\n");
for (const [table, t] of Object.entries(tables)) console.log(`${table}: ${t.rows.length}`);
console.log(`bytes: ${statements.join("\n").length}`);
