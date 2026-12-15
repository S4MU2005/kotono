/**
 * Confere a skill inteira contra o código do projeto. Na raiz:
 *   npx tsx --tsconfig tsconfig.json .claude/skills/kotono-linguistic-pedagogy/scripts/check.ts [--write] [--online]
 * --write   regera os .schema.json a partir de schemas/schemas.ts
 * --online  confere o título de cada DOI no Crossref
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { courses } from "../../../../content/index";
import { checkCourse } from "@/modules/content/check";
import type { Course } from "@/modules/content/schema";
import { lessonTemplate } from "../templates/lesson.template";
import { DIMENSIONS, evalCaseSchema, SCHEMAS, sourceSchema } from "../schemas/schemas";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = new Set(process.argv.slice(2));
const problems: string[] = [];
const read = (file: string) => readFileSync(path.join(root, file), "utf8").replace(/\r\n/g, "\n");

async function main() {
  // 1. Schemas JSON em dia com o Zod.
  for (const [name, schema] of Object.entries(SCHEMAS)) {
    const file = `schemas/${name}.schema.json`;
    const json = JSON.stringify(z.toJSONSchema(schema), null, 2) + "\n";
    if (args.has("--write")) writeFileSync(path.join(root, file), json);
    else if (!existsSync(path.join(root, file)) || read(file) !== json) problems.push(`${file} desatualizado: rode com --write`);
  }

  // 2. Fontes.
  const sources = z.array(sourceSchema).safeParse(JSON.parse(read("references/sources.json")));
  if (!sources.success) problems.push(...sources.error.issues.map((i) => `sources.json ${i.path.join(".")}: ${i.message}`));
  const ids = new Set<string>();
  for (const s of sources.data ?? []) {
    if (ids.has(s.id)) problems.push(`fonte repetida: ${s.id}`);
    ids.add(s.id);
  }

  // 3. Casos: formato, ids únicos e as nove dimensões nos dois idiomas.
  const cases = z.array(evalCaseSchema).safeParse(JSON.parse(read("evals/cases.json")));
  if (!cases.success) problems.push(...cases.error.issues.map((i) => `cases.json ${i.path.join(".")}: ${i.message}`));
  else {
    if (new Set(cases.data.map((c) => c.id)).size !== cases.data.length) problems.push("cases.json tem id repetido");
    for (const language of ["ja", "ko"])
      for (const dimension of DIMENSIONS)
        if (!cases.data.some((c) => c.language === language && c.dimension === dimension)) problems.push(`sem caso de ${dimension} em ${language}`);
  }

  // 4. O modelo de aula passa no validador do produto, dentro do curso real.
  const ko = courses.find((c) => c.language === "ko") as Course;
  const withTemplate: Course = { ...ko, units: ko.units.map((u, i) => (i === 0 ? { ...u, lessons: [...u.lessons, lessonTemplate] } : u)) };
  const before = new Set(checkCourse(ko).map((i) => JSON.stringify(i)));
  problems.push(...checkCourse(withTemplate).map((i) => JSON.stringify(i)).filter((i) => !before.has(i)).map((i) => `modelo de aula: ${i}`));

  // 5. Links relativos, âncoras e ids de fonte citados.
  const docs = ["SKILL.md", ...["references", "templates", "evals"].flatMap((d) => readdirSync(path.join(root, d)).filter((f) => f.endsWith(".md")).map((f) => `${d}/${f}`))];
  for (const file of docs) {
    const text = read(file);
    for (const [, href] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^https?:/.test(href)) continue;
      const [target, anchor] = href.split("#");
      const full = target ? path.resolve(root, path.dirname(file), target) : path.join(root, file);
      if (!existsSync(full)) problems.push(`${file}: link quebrado ${href}`);
      else if (anchor && full.endsWith(".md")) {
        const slugs = [...readFileSync(full, "utf8").matchAll(/^#+ (.+)$/gm)].map((m) =>
          m[1].toLowerCase().trim().replace(/[^\p{L}\p{N}\s-]/gu, "").replace(/\s/g, "-"),
        );
        if (!slugs.includes(decodeURIComponent(anchor))) problems.push(`${file}: âncora inexistente ${href}`);
      }
    }
    for (const [, ref] of text.matchAll(/`([a-z]+(?:-[a-z0-9]+)*-(?:19|20)\d{2}|nikl-[a-z-]+)`/g)) if (!ids.has(ref)) problems.push(`${file}: fonte não registrada ${ref}`);
  }

  // 6. Cabeçalho da skill.
  const front = /^---\nname: kotono-linguistic-pedagogy\ndescription: (.+)\n---/.exec(read("SKILL.md"));
  if (!front || front[1].length > 1024) problems.push("SKILL.md: cabeçalho ausente ou descrição com mais de 1024 caracteres");

  // 7. DOIs no Crossref.
  let dois = 0;
  if (args.has("--online")) {
    const norm = (s: string) => s.toLowerCase().replace(/<[^>]+>/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    for (const s of sources.data ?? []) {
      if (!s.doi) continue;
      dois += 1;
      const res = await fetch(`https://api.crossref.org/works/${s.doi}`);
      if (!res.ok) {
        problems.push(`${s.id}: DOI ${s.doi} respondeu ${res.status}`);
        continue;
      }
      const { message } = (await res.json()) as { message: { title: string[] } };
      const official = norm(message.title[0]);
      const ours = norm(s.title);
      if (!ours.startsWith(official) && !official.startsWith(ours)) problems.push(`${s.id}: título difere do Crossref: ${message.title[0]}`);
    }
  }

  if (problems.length > 0) {
    console.error(problems.map((p) => `✗ ${p}`).join("\n"));
    process.exitCode = 1;
    return;
  }
  console.log(`✓ ${Object.keys(SCHEMAS).length} schemas, ${ids.size} fontes, ${cases.data?.length} casos, ${docs.length} documentos e o modelo de aula${args.has("--online") ? `, ${dois} DOIs conferidos` : ""}`);
}

void main();
