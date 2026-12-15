// Valida todo o conteúdo e gera supabase/seed/content.sql. Uso: npm run content:build
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { contrasts, courses } from "../content/index";
import { checkCourse } from "../src/modules/content/check";
import { checkDrills } from "../src/modules/content/drills-check";
import { courseToSql } from "../src/modules/content/to-sql";
import { coverage } from "../src/modules/content/coverage";
import { collectAudio } from "../src/modules/audio/collect";
import { EMPTY_MANIFEST, type AudioManifest } from "../src/modules/audio/manifest";
import { AUDIO_READY } from "../src/modules/audio/ready";
import { readyByLanguage } from "./audio-ready";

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

const drillProblems = checkDrills(courses, contrasts);
if (drillProblems.length > 0) {
  failed = true;
  console.error(`✗ treino de erros: ${drillProblems.length} problema(s)`);
  for (const p of drillProblems) console.error(`  ${p}`);
}

// Áudio pré-gerado: cobertura sempre; com AUDIO_STRICT=1, falta de arquivo é erro.
const manifest: AudioManifest = existsSync("content/audio-manifest.json") ? JSON.parse(readFileSync("content/audio-manifest.json", "utf8")) : EMPTY_MANIFEST;
const audio = readyByLanguage(courses.flatMap(collectAudio), manifest);
console.log(`Áudio pré-gerado: ${audio.coverage.ready}/${audio.coverage.total} arquivos${audio.coverage.ready < audio.coverage.total ? " (o que falta toca com a voz do navegador; gere com npm run audio:generate)" : ""}`);
for (const lang of ["ja", "ko"] as const) {
  if (AUDIO_READY[lang] && !audio[lang]) {
    failed = true;
    console.error(`✗ ${lang}: src/modules/audio/ready.ts diz que o áudio está completo, mas faltam arquivos. Rode npm run audio:generate.`);
  }
}
if (process.env.AUDIO_STRICT === "1" && audio.coverage.ready < audio.coverage.total) {
  failed = true;
  console.error(`✗ AUDIO_STRICT: faltam ${audio.coverage.total - audio.coverage.ready} áudios, por exemplo:`);
  for (const m of audio.coverage.missing.slice(0, 10)) console.error(`  ${m.path} (${m.source}): ${m.text}`);
}
if (failed) process.exit(1);
writeFileSync("supabase/seed/content.sql", sql.join("\n"));
console.log("Gerado supabase/seed/content.sql");
