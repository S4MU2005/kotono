// Valida todo o conteúdo e gera supabase/seed/content.sql. Uso: npm run content:build
import { writeFileSync } from "node:fs";
import { courses } from "../content/index";
import { checkCourse } from "../src/modules/content/check";
import { courseToSql } from "../src/modules/content/to-sql";
import { coverage } from "../src/modules/content/coverage";

let failed = false;
const sql: string[] = [];
for (const course of courses) {
  const issues = checkCourse(course);
  const lessons = course.units.flatMap((u) => u.lessons);
  const exercises = lessons.flatMap((l) => l.exercises).length;
  if (issues.length > 0) {
    failed = true;
    console.error(`✗ ${course.language} v${course.version}: ${issues.length} problema(s)`);
    for (const i of issues) console.error(`  [${i.code}] ${i.path}: ${i.message}`);
  } else {
    const en = coverage(course, "en");
    console.log(`✓ ${course.language} v${course.version}: ${course.items.length} itens, ${lessons.length} aulas, ${exercises} exercícios · inglês ${Math.round(en.ratio * 100)}% (${en.translated}/${en.total} textos)`);
    sql.push(courseToSql(course));
  }
}
if (failed) process.exit(1);
writeFileSync("supabase/seed/content.sql", sql.join("\n"));
console.log("Gerado supabase/seed/content.sql");
