import { describe, expect, it } from "vitest";
import { contrasts, courses } from "../../../content";
import { checkDrills } from "@/modules/content/drills-check";
import { errorJourneys } from "@/modules/learning/error-journey";
import { createMemory, reviewMemory } from "@/modules/learning/memory";
import { facetStatus, isLessonMastered } from "@/modules/learning/mastery";
import type { Lesson } from "@/modules/content/schema";

const TZ = "America/Sao_Paulo";
const TAG = "particle.wo";
const at = (day: number, hour = 15) => new Date(Date.UTC(2026, 2, day, hour)).toISOString();
const errors = (...days: number[]) => days.map((d) => ({ tag: TAG, createdAt: at(d) }));
const hits = (...times: string[]) => times.map((createdAt) => ({ exerciseId: "wo", createdAt }));
const run = (e: ReturnType<typeof errors>, s: ReturnType<typeof hits>) => errorJourneys(e, s, (id) => (id === "wo" ? [TAG] : []), TZ);

describe("caminho de um erro recorrente", () => {
  it("menos de 3 erros em 7 dias não é recorrente", () => {
    expect(run(errors(1, 2), [])).toEqual([]);
    expect(run(errors(1, 9, 18), [])).toEqual([]);
  });
  it("3 erros em 7 dias entram como recorrente", () => {
    expect(run(errors(1, 3, 5), [])[0]).toMatchObject({ tag: TAG, errors: 3, goodDays: 0, status: "recurring" });
  });
  it("acertar no mesmo dia do erro não conta", () => {
    expect(run(errors(1, 3, 5), hits(at(5, 16), at(5, 18)))[0].goodDays).toBe(0);
  });
  it("vários acertos no mesmo dia contam como um", () => {
    expect(run(errors(1, 3, 5), hits(at(6, 13), at(6, 14), at(7)))[0]).toMatchObject({ goodDays: 2, status: "improving" });
  });
  it("3 dias diferentes com acerto: superado", () => {
    expect(run(errors(1, 3, 5), hits(at(6), at(8), at(12)))[0]).toMatchObject({ goodDays: 3, status: "overcome" });
  });
  it("errar de novo recomeça a contagem", () => {
    expect(run(errors(1, 3, 5, 13), hits(at(6), at(8), at(12)))[0]).toMatchObject({ goodDays: 0, status: "recurring" });
  });
  it("o dia é o do fuso do aluno, não o UTC", () => {
    // 01h UTC do dia 6 ainda é dia 5 em São Paulo.
    expect(run(errors(1, 3, 5), hits(at(6, 1)))[0].goodDays).toBe(0);
  });
  it("acerto em exercício de outro erro não conta, e erros de item ficam de fora", () => {
    expect(run(errors(1, 3, 5), [{ exerciseId: "outro", createdAt: at(6) }])[0].goodDays).toBe(0);
    expect(errorJourneys([1, 2, 3].map((d) => ({ tag: "miss:x:reading", createdAt: at(d) })), [], () => [], TZ)).toEqual([]);
  });
});

describe("treino de erros do conteúdo", () => {
  it("todo erro tem nome, contraste e exercícios suficientes", () => {
    expect(checkDrills(courses, contrasts)).toEqual([]);
  });
  it("acusa erro sem contraste", () => {
    expect(checkDrills(courses, {}).length).toBeGreaterThan(0);
  });
});

describe("conhecido exige acerto em outro dia", () => {
  const T0 = new Date("2026-01-01T12:00:00Z");
  const after = (minutes: number) => new Date(T0.getTime() + minutes * 60_000);
  const DAY = 24 * 60;
  it("dois acertos na mesma sessão não bastam", async () => {
    const first = (await reviewMemory(await createMemory(T0), "good", T0)).card;
    expect(facetStatus((await reviewMemory(first, "good", after(3))).card)).toBe("learning");
  });
  it("errar e acertar dez minutos depois não basta", async () => {
    const first = (await reviewMemory(await createMemory(T0), "again", T0)).card;
    expect(facetStatus((await reviewMemory(first, "good", after(10))).card)).toBe("learning");
  });
  it("acertar no dia seguinte basta; errar de novo volta para aprendendo", async () => {
    const first = (await reviewMemory(await createMemory(T0), "good", T0)).card;
    const known = (await reviewMemory(first, "good", after(DAY))).card;
    expect(facetStatus(known)).toBe("known");
    const lapsed = (await reviewMemory(known, "again", after(5 * DAY))).card;
    expect(facetStatus(lapsed)).toBe("learning");
    expect(facetStatus((await reviewMemory(lapsed, "good", after(5 * DAY + 10))).card)).toBe("learning");
  });
});

describe("aula dominada", () => {
  const lesson = courses[0].units[0].lessons[0] as Lesson;
  it("só com todas as habilidades treinadas conhecidas", () => {
    expect(isLessonMastered(lesson, () => "known")).toBe(true);
    const first = lesson.exercises[0].targets[0];
    expect(isLessonMastered(lesson, (item, facet) => (item === first.itemId && facet === first.facet ? "learning" : "known"))).toBe(false);
  });
});
