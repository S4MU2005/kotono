import { describe, expect, it } from "vitest";
import { onboardingSchema } from "@/modules/onboarding/schema";
import { gradePlacement, placementQuestions, scriptItems } from "@/modules/onboarding/placement";
import { courses } from "../../../content";

const base = { language: "ja", goal: "travel", motivations: ["anime_manga"], dailyMinutes: 15, selfLevel: "zero", instructionLocale: "pt-BR", timezone: "America/Sao_Paulo" };

describe("onboardingSchema", () => {
  it("aceita dados válidos", () => expect(onboardingSchema.safeParse(base).success).toBe(true));
  it("objetivo e nível podem ser pulados", () =>
    expect(onboardingSchema.safeParse({ ...base, goal: null, selfLevel: null, motivations: [] }).success).toBe(true));
  it("idioma é obrigatório", () => expect(onboardingSchema.safeParse({ ...base, language: "zh" }).success).toBe(false));
  it("tempo fora da lista é recusado", () => expect(onboardingSchema.safeParse({ ...base, dailyMinutes: 7 }).success).toBe(false));
  it("fuso inexistente é recusado", () => expect(onboardingSchema.safeParse({ ...base, timezone: "Marte/Olympus" }).success).toBe(false));
  it("explicações em inglês são aceitas; outro idioma não", () => {
    expect(onboardingSchema.safeParse({ ...base, instructionLocale: "en" }).success).toBe(true);
    expect(onboardingSchema.safeParse({ ...base, instructionLocale: "es" }).success).toBe(false);
  });
});

describe("nivelamento de escrita", () => {
  for (const course of courses) {
    it(`${course.language}: 10 perguntas, 4 opções distintas, a certa entre elas`, () => {
      const qs = placementQuestions(course, "seed-1");
      expect(qs).toHaveLength(10);
      const items = new Map(course.items.map((i) => [i.id, i]));
      for (const q of qs) {
        expect(new Set(q.options).size).toBe(4);
        expect(q.options).toContain(items.get(q.itemId)!.romanization);
      }
    });
    it(`${course.language}: só usa caracteres das aulas de escrita`, () => {
      expect(scriptItems(course).every((i) => i.kind === "kana" || i.kind === "jamo")).toBe(true);
    });
  }

  it("80% ou mais com pelo menos 8 respostas: passa", () => {
    const course = courses[0];
    const qs = placementQuestions(course, "s");
    const items = new Map(course.items.map((i) => [i.id, i]));
    const answers = Object.fromEntries(qs.map((q, i) => [q.itemId, i < 8 ? items.get(q.itemId)!.romanization! : "x"]));
    expect(gradePlacement(course, answers)).toEqual({ score: 0.8, passed: true, total: 10 });
  });
  it("abaixo de 80%: não passa", () => {
    const course = courses[0];
    const qs = placementQuestions(course, "s");
    const answers = Object.fromEntries(qs.map((q) => [q.itemId, "x"]));
    expect(gradePlacement(course, answers).passed).toBe(false);
  });
  it("ids inventados não contam", () => {
    expect(gradePlacement(courses[0], { "ja.kana.zzz": "a" })).toEqual({ score: 0, passed: false, total: 0 });
  });
});
