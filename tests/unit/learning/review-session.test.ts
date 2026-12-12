import { describe, expect, it } from "vitest";
import { buildReviewSession, type ExerciseRef } from "@/modules/learning/review-session";
import { courses } from "../../../content";

const refs: ExerciseRef[] = courses.flatMap((c) =>
  c.units.flatMap((u) => u.lessons.flatMap((l) => l.exercises.map((exercise) => ({ exercise, lessonId: l.id, isAssessment: Boolean(l.isAssessment) })))),
);

describe("buildReviewSession", () => {
  const due = [
    { itemId: "ja.kana.a", facet: "reading" as const, dueAt: "2026-01-02T00:00:00Z" },
    { itemId: "ja.w.sushi", facet: "meaning_recognition" as const, dueAt: "2026-01-01T00:00:00Z" },
    { itemId: "ja.kana.ki", facet: "reading" as const, dueAt: "2026-01-03T00:00:00Z" },
  ];

  it("cada exercício escolhido treina uma faceta vencida", () => {
    const ids = buildReviewSession(due, refs, { limit: 10, seed: "s" });
    expect(ids.length).toBe(3);
    for (const id of ids) {
      const ex = refs.find((r) => r.exercise.id === id)!.exercise;
      expect(ex.targets.some((t) => due.some((d) => d.itemId === t.itemId && d.facet === t.facet))).toBe(true);
    }
  });

  it("respeita o limite, priorizando a mais atrasada", () => {
    const ids = buildReviewSession(due, refs, { limit: 1, seed: "s" });
    const ex = refs.find((r) => r.exercise.id === ids[0])!.exercise;
    expect(ex.targets.some((t) => t.itemId === "ja.w.sushi")).toBe(true);
  });

  it("não repete exercício e ignora faceta sem exercício", () => {
    const ids = buildReviewSession([...due, { itemId: "ja.kana.zz", facet: "reading", dueAt: "2026-01-01T00:00:00Z" }], refs, { limit: 10, seed: "s" });
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBe(3);
  });

  it("prefere exercícios de aula a exercícios de avaliação", () => {
    const ids = buildReviewSession([{ itemId: "ja.w.sushi", facet: "writing", dueAt: "2026-01-01T00:00:00Z" }], refs, { limit: 5, seed: "x" });
    // A escrita de すし só é treinada na avaliação: ainda assim aparece.
    expect(ids).toEqual(["ja.l1.u1.a.e5"]);
  });

  it("sem nada vencido: sessão vazia", () => {
    expect(buildReviewSession([], refs, { limit: 10, seed: "s" })).toEqual([]);
  });
});
