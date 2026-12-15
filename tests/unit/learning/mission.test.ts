import { describe, expect, it } from "vitest";
import type { ExerciseDefinition, Facet } from "@/modules/content/schema";
import { exerciseCompetences, scoreMission, type MissionAttempt } from "@/modules/learning/mission";
import { courses } from "../../../content";

const L = (s: string) => ({ "pt-BR": s });
const START = "2026-01-01T12:00:00Z";
const at = (seconds: number) => new Date(Date.parse(START) + seconds * 1000).toISOString();

function choice(id: string, facet: Facet, extra: Partial<ExerciseDefinition> = {}): ExerciseDefinition {
  return {
    id, type: "multiple_choice", lang: "ja", prompt: L("x"), targets: [{ itemId: "ja.w.x", facet }],
    payload: { question: "x", questionLang: "ja", options: [{ id: "a", text: "a" }, { id: "b", text: "b" }] },
    answerKey: { correct: "a", explanation: L("x") },
    ...extra,
  } as ExerciseDefinition;
}
const listen = (id: string): ExerciseDefinition => ({
  id, type: "audio_to_text", lang: "ja", prompt: L("x"), targets: [{ itemId: "ja.w.x", facet: "listening" }],
  payload: { audioText: "x", options: [{ id: "a", text: "a" }, { id: "b", text: "b" }] },
  answerKey: { correct: "a", explanation: L("x") },
});
const free: ExerciseDefinition = {
  id: "free", type: "sentence_production", lang: "ja", prompt: L("x"), targets: [{ itemId: "ja.w.x", facet: "usage" }],
  payload: { task: L("x") },
  answerKey: { accepted: ["すし"], model: "すし", explanation: L("x") },
};
const hit = (exerciseId: string, s = 1): MissionAttempt => ({ exerciseId, answer: { optionId: "a" }, createdAt: at(s) });
const miss = (exerciseId: string, s = 1): MissionAttempt => ({ exerciseId, answer: { optionId: "b" }, createdAt: at(s) });

describe("nota da Missão", () => {
  it("passa com 70% ou mais em cada competência", () => {
    const r = scoreMission([choice("r1", "reading"), listen("l1")], [hit("r1"), hit("l1")], START);
    expect(r).toEqual({ scores: { reading: 1, listening: 1 }, notMeasured: [], passed: true });
  });

  it("não compensa uma competência com outra: 4/5 em leitura e 2/3 em escuta não passa", () => {
    const reading = ["r1", "r2", "r3", "r4", "r5"].map((id) => choice(id, "reading"));
    const listening = ["l1", "l2", "l3"].map(listen);
    const r = scoreMission(
      [...reading, ...listening],
      [hit("r1"), hit("r2"), hit("r3"), hit("r4"), miss("r5"), hit("l1"), hit("l2"), miss("l3")],
      START,
    );
    expect(r.scores).toEqual({ reading: 0.8, listening: 0.67 });
    expect(r.passed).toBe(false);
  });

  it("vale a primeira tentativa, mesmo que as linhas cheguem fora de ordem", () => {
    expect(scoreMission([choice("r1", "reading")], [hit("r1", 9), miss("r1", 2)], START).scores.reading).toBe(0);
  });

  it("ignora tentativas de antes do início da rodada", () => {
    expect(scoreMission([choice("r1", "reading")], [miss("r1", -60), hit("r1", 5)], START).scores.reading).toBe(1);
  });

  it("a variante da trilha conta pelo exercício base", () => {
    const base = choice("r1", "reading");
    const variant = choice("r1.travel", "reading", { variantOf: "r1", track: "travel" });
    expect(scoreMission([base, variant], [hit("r1.travel")], START)).toMatchObject({ scores: { reading: 1 }, passed: true });
  });

  it("áudio pulado fica não medido e não reprova", () => {
    const r = scoreMission([choice("r1", "reading"), listen("l1")], [hit("r1")], START);
    expect(r).toEqual({ scores: { reading: 1 }, notMeasured: ["listening"], passed: true });
  });

  it("exercício sem áudio e sem resposta vale zero", () => {
    const r = scoreMission([choice("r1", "reading"), choice("r2", "reading")], [hit("r1")], START);
    expect(r.scores.reading).toBe(0.5);
    expect(r.passed).toBe(false);
  });

  it("resposta livre não reconhecida e resposta gravada em formato inválido ficam fora da conta", () => {
    const r = scoreMission(
      [choice("r1", "reading"), choice("r2", "reading"), free],
      [hit("r1"), { exerciseId: "r2", answer: { formato: "antigo" }, createdAt: at(1) }, { exerciseId: "free", answer: { text: "outra coisa" }, createdAt: at(1) }],
      START,
    );
    expect(r).toEqual({ scores: { reading: 1 }, notMeasured: ["conversation"], passed: true });
  });

  it("sem nenhuma tentativa não passa", () => {
    expect(scoreMission([listen("l1")], [], START).passed).toBe(false);
  });
});

describe("Missões publicadas", () => {
  const missions = courses.flatMap((c) => c.units.flatMap((u) => u.lessons.filter((l) => l.isAssessment)));

  it("toda unidade termina numa Missão com abertura", () => {
    for (const course of courses) {
      for (const unit of course.units) {
        const last = unit.lessons.at(-1)!;
        expect(last.isAssessment, unit.id).toBe(true);
        expect(last.blocks[0].kind, unit.id).toBe("mission_brief");
      }
    }
  });

  for (const mission of missions) {
    it(`${mission.id}: o passo de fala nunca entra na nota`, () => {
      const base = mission.exercises.filter((ex) => !ex.variantOf);
      expect(mission.blocks.some((b) => b.kind === "shadowing")).toBe(true);
      expect(base.flatMap(exerciseCompetences)).not.toContain("pronunciation");
    });

    // Resposta livre não reconhecida sai da conta; sem um exercício fechado, dava para passar sem ser medido.
    it(`${mission.id}: cada competência fora a escuta tem exercício de correção fechada`, () => {
      const base = mission.exercises.filter((ex) => !ex.variantOf);
      const open = new Set(["sentence_production", "contextual_translation"]);
      const all = new Set(base.flatMap(exerciseCompetences));
      const closed = new Set(base.filter((ex) => !open.has(ex.type)).flatMap(exerciseCompetences));
      expect([...closed].sort()).toEqual([...all].sort());
      expect([...all]).toEqual(expect.arrayContaining(["listening", "conversation"]));
    });

    it(`${mission.id}: um erro sozinho não reprova (4 chances por competência; 3 em escrita, que dá crédito parcial)`, () => {
      const base = mission.exercises.filter((ex) => !ex.variantOf && !["sentence_production", "contextual_translation"].includes(ex.type));
      const counts = new Map<string, number>();
      for (const c of base.flatMap(exerciseCompetences)) counts.set(c, (counts.get(c) ?? 0) + 1);
      for (const [c, n] of counts) expect(n, c).toBeGreaterThanOrEqual(c === "writing" ? 3 : 4);
    });

    it(`${mission.id}: não bloqueia a unidade seguinte`, () => {
      const lessons = courses.flatMap((c) => c.units.flatMap((u) => u.lessons));
      for (const l of lessons) expect(l.prerequisites).not.toContain(mission.id);
    });
  }
});
