import { describe, expect, it } from "vitest";
import { courses } from "../../../content";
import { planDay } from "@/modules/learning/daily-plan";
import { reviewForecast } from "@/modules/learning/forecast";
import { lessonPreview, safeDueTexts } from "@/modules/learning/lesson-preview";
import { splitTarget } from "@/modules/learning/mixed-text";
import { todayActions } from "@/modules/learning/next-action";
import { MIN_RETENTION_REVIEWS, spacedRetention, type ReviewLog } from "@/modules/learning/retention";

const NOW = new Date("2026-03-12T15:00:00Z"); // 12h em São Paulo
const SP = "America/Sao_Paulo";
const ago = (hours: number) => new Date(NOW.getTime() - hours * 3_600_000).toISOString();
const log = (itemId: string, hours: number, grade: ReviewLog["grade"] = "good", facet = "reading"): ReviewLog => ({ itemId, facet, grade, reviewedAt: ago(hours) });

describe("spacedRetention", () => {
  /** n itens com a primeira resposta há 3 dias e a segunda há 1 dia. */
  const pairs = (n: number, grade: ReviewLog["grade"] = "good", lang = "ja") => Array.from({ length: n }, (_, i) => [log(`${lang}.x${i}`, 72), log(`${lang}.x${i}`, 24, grade)]).flat();

  it("sem histórico, falta tudo", () => expect(spacedRetention([], "ja", NOW)).toEqual({ rate: null, reviews: 0, missing: MIN_RETENTION_REVIEWS }));
  it("a primeira resposta e as repetições da mesma sessão não contam", () => {
    const same = Array.from({ length: 30 }, (_, i) => log("ja.a", 5 - i * 0.1));
    expect(spacedRetention(same, "ja", NOW).reviews).toBe(0);
  });
  it("exatamente 20 h conta; um pouco menos não", () => {
    expect(spacedRetention([log("ja.a", 30), log("ja.a", 10)], "ja", NOW).reviews).toBe(1);
    expect(spacedRetention([log("ja.a", 30), log("ja.a", 10.01)], "ja", NOW).reviews).toBe(0);
  });
  it("compara com a resposta anterior, não com a primeira", () => {
    expect(spacedRetention([log("ja.a", 50), log("ja.a", 31), log("ja.a", 12)], "ja", NOW).reviews).toBe(0);
  });
  it("habilidades diferentes do mesmo item não se misturam", () => {
    expect(spacedRetention([log("ja.a", 48, "good", "reading"), log("ja.a", 2, "good", "listening")], "ja", NOW).reviews).toBe(0);
  });
  it("9 revisões escondem o número; 10 mostram", () => {
    expect(spacedRetention(pairs(9), "ja", NOW)).toEqual({ rate: null, reviews: 9, missing: 1 });
    expect(spacedRetention(pairs(10), "ja", NOW)).toEqual({ rate: 1, reviews: 10, missing: 0 });
  });
  it("só again conta como esquecido", () => {
    const logs = [...pairs(8, "hard"), log("ja.y1", 72), log("ja.y1", 24, "again"), log("ja.y2", 72), log("ja.y2", 24, "again")];
    expect(spacedRetention(logs, "ja", NOW).rate).toBeCloseTo(0.8);
  });
  it("separa os idiomas", () => {
    expect(spacedRetention([...pairs(10), ...pairs(4, "again", "ko")], "ja", NOW).rate).toBe(1);
    expect(spacedRetention([...pairs(10), ...pairs(4, "again", "ko")], "ko", NOW).reviews).toBe(4);
  });
  it("janela de 30 dias: a anterior pode ser mais antiga, a contada não", () => {
    expect(spacedRetention([log("ja.a", 24 * 40), log("ja.a", 24 * 29)], "ja", NOW).reviews).toBe(1);
    expect(spacedRetention([log("ja.a", 24 * 40), log("ja.a", 24 * 31)], "ja", NOW).reviews).toBe(0);
  });
  it("a ordem das páginas não muda o resultado", () => {
    const logs = pairs(12);
    expect(spacedRetention([...logs].reverse(), "ja", NOW)).toEqual(spacedRetention(logs, "ja", NOW));
  });
});

describe("reviewForecast", () => {
  it("7 dias a partir de hoje, no fuso do aluno; atrasadas entram em hoje", () => {
    const f = reviewForecast(["2026-03-01T00:00:00Z", "2026-03-12T20:00:00Z", "2026-03-13T02:30:00Z", "2026-03-13T03:30:00Z", "2026-03-18T12:00:00Z", "2026-03-19T12:00:00Z"], SP, NOW);
    expect(f.map((d) => d.day)).toEqual(["2026-03-12", "2026-03-13", "2026-03-14", "2026-03-15", "2026-03-16", "2026-03-17", "2026-03-18"]);
    expect(f.map((d) => d.count)).toEqual([3, 1, 0, 0, 0, 0, 1]);
  });
});

describe("todayActions", () => {
  const next = { id: "ja.l1.u1.1", minutes: 15 };
  it("revisões primeiro, depois a aula", () => {
    const plan = planDay({ dailyMinutes: 20, dueReviews: 6, nextLesson: { id: "a", minutes: 8 }, weakSpots: ["x"] });
    expect(todayActions(plan, { id: "a", minutes: 8 }, null).map((a) => a.kind)).toEqual(["review", "lesson", "practice"]);
  });
  it("aula maior que o tempo diário não deixa a tela vazia", () => {
    const plan = planDay({ dailyMinutes: 5, dueReviews: 0, nextLesson: next, weakSpots: [] });
    expect(plan.lesson).toBeUndefined();
    expect(todayActions(plan, next, null)).toEqual([{ kind: "lesson", ...next }]);
  });
  it("revisões demais: só revisar", () => {
    const plan = planDay({ dailyMinutes: 5, dueReviews: 200, nextLesson: next, weakSpots: ["x"] });
    expect(todayActions(plan, next, next).map((a) => a.kind)).toEqual(["review"]);
  });
  it("tudo concluído: sobra a Missão sem carimbo, ou nada", () => {
    const plan = planDay({ dailyMinutes: 15, dueReviews: 0, weakSpots: [] });
    expect(todayActions(plan, null, next).map((a) => a.kind)).toEqual(["mission_retry"]);
    expect(todayActions(plan, null, null)).toEqual([]);
  });
});

describe("lessonPreview", () => {
  it("toda aula do curso tem algo para mostrar antes de abrir", () => {
    for (const c of courses)
      for (const l of c.units.flatMap((u) => u.lessons)) {
        const p = lessonPreview(l, (id) => c.items.find((i) => i.id === id) ?? null);
        expect(p.characters.length + p.words.length + p.goals.length + (p.line ? 1 : 0), l.id).toBeGreaterThan(0);
        if (l.isAssessment) expect(p.goals.length, l.id).toBeGreaterThan(0);
      }
  });
});

describe("safeDueTexts", () => {
  const same = (id: string) => id.replace(/\d/, "");
  it("esconde o item quando o texto dele é a resposta de alguma revisão", () => {
    expect(safeDueTexts([{ itemId: "a", facet: "reading" }, { itemId: "b", facet: "reading" }, { itemId: "b", facet: "meaning_recall" }, { itemId: "c", facet: "listening" }, { itemId: "a", facet: "meaning_recognition" }], same)).toEqual(["a"]);
  });
  it("mesmo texto em dois itens aparece uma vez, e some se for resposta de um deles", () => {
    expect(safeDueTexts([{ itemId: "に1", facet: "reading" }, { itemId: "に2", facet: "meaning_recognition" }], same)).toEqual(["に"]);
    expect(safeDueTexts([{ itemId: "に1", facet: "reading" }, { itemId: "に2", facet: "meaning_recall" }], same)).toEqual([]);
  });
});

describe("splitTarget", () => {
  it("separa japonês e coreano do português", () => {
    expect(splitTarget("Hiragana: か e さ").filter((p) => p.target).map((p) => p.text)).toEqual(["か", "さ"]);
    expect(splitTarget("받침 e ligação (연음)")).toEqual([{ text: "받침", target: true }, { text: " e ligação (", target: false }, { text: "연음", target: true }, { text: ")", target: false }]);
  });
});
