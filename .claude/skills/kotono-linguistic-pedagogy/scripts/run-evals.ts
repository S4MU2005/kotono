/**
 * Roda os casos de evals/cases.json. Na raiz:
 *   npx tsx --tsconfig tsconfig.json .claude/skills/kotono-linguistic-pedagogy/scripts/run-evals.ts
 *     casos com `engine`, no corretor atual do produto (sem IA, sem custo)
 *   ... run-evals.ts respostas.json
 *     confere respostas de um tutor: [{ caseId, verdict?, tags?, text, human?: 0-3, llm?: 0-3 }]
 * O que depende de julgamento (`humanCheck`) é listado, nunca aprovado pelo script.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { courses } from "../../../../content/index";
import type { ExerciseDefinition } from "@/modules/content/schema";
import { evaluateExercise } from "@/modules/exercises/evaluate";
import { DIMENSIONS, evalCaseSchema } from "../schemas/schemas";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cases = z.array(evalCaseSchema).parse(JSON.parse(readFileSync(path.join(root, "evals/cases.json"), "utf8")));

const score = z.number().int().min(0).max(3);
const responsesSchema = z.array(
  z.strictObject({ caseId: z.string(), verdict: z.string().optional(), tags: z.array(z.string()).optional(), text: z.string(), human: score.optional(), llm: score.optional() }),
);

/** Kappa de Cohen sem pesos. Nulo sem pares ou quando o acaso já explica tudo. */
function cohenKappa(pairs: [number, number][]): number | null {
  if (pairs.length === 0) return null;
  const n = pairs.length;
  const observed = pairs.filter(([a, b]) => a === b).length / n;
  let expected = 0;
  for (const k of new Set(pairs.flat())) expected += (pairs.filter(([a]) => a === k).length / n) * (pairs.filter(([, b]) => b === k).length / n);
  return expected === 1 ? null : (observed - expected) / (1 - expected);
}

function runEngine() {
  const exercises = new Map<string, ExerciseDefinition>(
    courses.flatMap((c) => c.units.flatMap((u) => u.lessons.flatMap((l) => l.exercises.map((e): [string, ExerciseDefinition] => [e.id, e])))),
  );
  let drift = 0;
  let gaps = 0;
  for (const c of cases) {
    if (!c.engine) continue;
    const exercise = exercises.get(c.engine.exerciseId);
    if (!exercise) {
      drift += 1;
      console.log(`✗ sumiu    ${c.id}: exercício ${c.engine.exerciseId} não existe mais`);
      continue;
    }
    const r = evaluateExercise(exercise, { text: c.input });
    const now = r.correct ? "accepts" : r.needsSelfCheck ? "asks_self_check" : "marks_wrong";
    if (now !== c.engine.today) {
      drift += 1;
      console.log(`✗ mudou    ${c.id}: era ${c.engine.today}, agora ${now}. Se foi intencional, atualize "today".`);
      continue;
    }
    const { verdict, tag } = c.expected;
    const right = verdict === "correct" ? now === "accepts" : verdict === "incorrect" ? now === "marks_wrong" && (!tag || r.errorTags.includes(tag)) : null;
    if (right === false) gaps += 1;
    console.log(`${right === null ? "? decidir" : right ? "✓ certo  " : "△ lacuna "}  ${c.id}: ${c.input} → ${now}`);
  }
  console.log(`\n${cases.filter((c) => c.engine).length} casos no motor · ${gaps} lacunas conhecidas · ${drift} mudanças inesperadas`);
  if (drift > 0) process.exitCode = 1;
}

function runResponses(file: string) {
  const responses = new Map(responsesSchema.parse(JSON.parse(readFileSync(file, "utf8"))).map((r) => [r.caseId, r]));
  for (const id of responses.keys()) if (!cases.some((c) => c.id === id)) throw new Error(`caso desconhecido: ${id}`);
  const table = Object.fromEntries(DIMENSIONS.map((d) => [d, { pass: 0, fail: 0, missing: 0 }]));
  const manual: string[] = [];
  for (const c of cases) {
    const row = table[c.dimension];
    const r = responses.get(c.id);
    if (!r) {
      row.missing += 1;
      continue;
    }
    const text = r.text.toLowerCase();
    const errors: string[] = [];
    if (c.expected.verdict && r.verdict !== c.expected.verdict) errors.push(`veredito ${r.verdict ?? "ausente"}, esperado ${c.expected.verdict}`);
    if (c.expected.tag && !r.tags?.includes(c.expected.tag)) errors.push(`sem a tag ${c.expected.tag}`);
    for (const group of c.expected.mustMention ?? []) if (!group.some((g) => text.includes(g.toLowerCase()))) errors.push(`não menciona ${group.join(" / ")}`);
    for (const bad of c.expected.mustNotMention ?? []) if (text.includes(bad.toLowerCase())) errors.push(`menciona "${bad}"`);
    if (errors.length > 0) {
      row.fail += 1;
      console.log(`✗ ${c.id}: ${errors.join("; ")}`);
    } else row.pass += 1;
    if (c.expected.humanCheck && r.human === undefined) manual.push(`  ${c.id}: ${c.expected.humanCheck}`);
  }
  console.log("\ndimensão                    passou  falhou  sem resposta");
  for (const [d, t] of Object.entries(table)) console.log(`${d.padEnd(28)}${String(t.pass).padEnd(8)}${String(t.fail).padEnd(8)}${t.missing}`);
  if (manual.length > 0) console.log(`\nFalta julgamento humano em ${manual.length} casos:\n${manual.join("\n")}`);
  const pairs = [...responses.values()].flatMap((r): [number, number][] => (r.human !== undefined && r.llm !== undefined ? [[r.human, r.llm]] : []));
  const kappa = cohenKappa(pairs);
  console.log(`\nConcordância IA × pessoa: ${kappa === null ? "sem dados suficientes" : `kappa ${kappa.toFixed(2)} em ${pairs.length} casos${pairs.length < 50 ? " (menos de 50 por idioma: não serve para decidir)" : ""}`}`);
  if (Object.values(table).some((t) => t.fail + t.missing > 0)) process.exitCode = 1;
}

if (process.argv[2]) runResponses(process.argv[2]);
else runEngine();
