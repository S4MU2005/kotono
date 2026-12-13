import type { Course } from "./schema";
import { exercisePositions } from "./positions";

const DOLLAR = "$kotono$";

function lit(value: unknown): string {
  if (value === null || value === undefined) return "null";
  if (typeof value === "number") return String(value);
  if (typeof value === "boolean") return value ? "true" : "false";
  const text = typeof value === "string" ? value : JSON.stringify(value);
  if (text.includes(DOLLAR)) throw new Error("Conteúdo contém o delimitador reservado $kotono$");
  return `${DOLLAR}${text}${DOLLAR}`;
}
const json = (v: unknown) => `${lit(JSON.stringify(v ?? null))}::jsonb`;
const textArray = (values: string[]) => `${lit(`{${values.map((v) => `"${v.replace(/"/g, '\\"')}"`).join(",")}}`)}::text[]`;

/**
 * SQL idempotente (upsert) do curso. Remove exercícios/aulas que saíram do conteúdo.
 * Roda com permissão de administrador (SQL Editor, MCP ou service role).
 */
export function courseToSql(course: Course): string {
  const out: string[] = [];
  const versionId = `${course.language}-${course.version}`;
  out.push(`-- Gerado por scripts/content-build.ts. Não editar à mão.`);
  out.push(`begin;`);
  out.push(
    `insert into public.curriculum_versions (id, language, version) values (${lit(versionId)}, ${lit(course.language)}, ${course.version}) on conflict (id) do nothing;`,
  );
  const lv = course.level;
  out.push(
    `insert into public.levels (id, language, position, title, can_do) values (${lit(lv.id)}, ${lit(course.language)}, ${lv.position}, ${json(lv.title)}, ${json(lv.canDo)}) on conflict (id) do update set position = excluded.position, title = excluded.title, can_do = excluded.can_do;`,
  );

  for (const item of course.items) {
    const fields = {
      text: item.text,
      reading: item.reading,
      romanization: item.romanization,
      meaning: item.meaning,
      register: item.register,
      pitch: item.pitch,
      mnemonic: item.mnemonic,
      example: item.example,
      facets: item.facets,
    };
    out.push(
      `insert into public.learning_items (id, language, kind, fields, level, exam_tags, reviewed_by) values (${lit(item.id)}, ${lit(item.language)}, ${lit(item.kind)}, ${json(fields)}, ${item.level}, ${textArray(item.examTags ?? [])}, ${lit(item.reviewedBy)}) on conflict (id) do update set kind = excluded.kind, fields = excluded.fields, level = excluded.level, exam_tags = excluded.exam_tags, reviewed_by = excluded.reviewed_by;`,
    );
  }

  const lessonIds: string[] = [];
  const exerciseIds: string[] = [];
  for (const unit of course.units) {
    out.push(
      `insert into public.units (id, level_id, position, title, can_do, theme) values (${lit(unit.id)}, ${lit(lv.id)}, ${unit.position}, ${json(unit.title)}, ${json(unit.canDo)}, ${lit(unit.theme)}) on conflict (id) do update set position = excluded.position, title = excluded.title, can_do = excluded.can_do, theme = excluded.theme;`,
    );
    for (const lesson of unit.lessons) {
      lessonIds.push(lesson.id);
      const meta = { title: lesson.title, isAssessment: lesson.isAssessment ?? false, blocks: lesson.blocks };
      out.push(
        `insert into public.lessons (id, unit_id, position, version, can_do, prerequisites, blocks) values (${lit(lesson.id)}, ${lit(unit.id)}, ${lesson.position}, ${course.version}, ${json(lesson.canDo)}, ${textArray(lesson.prerequisites)}, ${json(meta)}) on conflict (id) do update set position = excluded.position, version = excluded.version, can_do = excluded.can_do, prerequisites = excluded.prerequisites, blocks = excluded.blocks;`,
      );
      const positions = exercisePositions(lesson.exercises);
      lesson.exercises.forEach((ex) => {
        exerciseIds.push(ex.id);
        const { answerKey, ...rest } = ex;
        const payload = { lang: rest.lang, prompt: rest.prompt, payload: rest.payload };
        out.push(
          `insert into public.exercises (id, lesson_id, position, type, payload, targets) values (${lit(ex.id)}, ${lit(lesson.id)}, ${positions.get(ex.id)}, ${lit(ex.type)}, ${json(payload)}, ${json(ex.targets)}) on conflict (id) do update set lesson_id = excluded.lesson_id, position = excluded.position, type = excluded.type, payload = excluded.payload, targets = excluded.targets;`,
        );
        out.push(
          `insert into public.exercise_answer_keys (exercise_id, answer_key) values (${lit(ex.id)}, ${json(answerKey)}) on conflict (exercise_id) do update set answer_key = excluded.answer_key;`,
        );
      });
    }
  }

  out.push(
    `delete from public.exercises e using public.lessons l, public.units u where e.lesson_id = l.id and l.unit_id = u.id and u.level_id = ${lit(lv.id)} and e.id <> all(${textArray(exerciseIds)});`,
  );
  out.push(
    `delete from public.lessons l using public.units u where l.unit_id = u.id and u.level_id = ${lit(lv.id)} and l.id <> all(${textArray(lessonIds)});`,
  );
  out.push(`commit;`);
  return out.join("\n") + "\n";
}
