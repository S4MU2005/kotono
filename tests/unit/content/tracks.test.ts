import { describe, expect, it } from "vitest";
import { resolveExerciseId, trackFromGoal } from "@/modules/content/tracks";
import type { Lesson } from "@/modules/content/schema";

describe("trilha a partir do objetivo", () => {
  it("mapeia cada objetivo; sem objetivo → cultura", () => {
    expect(trackFromGoal("travel")).toBe("travel");
    expect(trackFromGoal("live")).toBe("travel");
    expect(trackFromGoal("culture")).toBe("culture");
    expect(trackFromGoal("friends")).toBe("culture");
    expect(trackFromGoal("study_work")).toBe("study");
    expect(trackFromGoal("exam")).toBe("study");
    expect(trackFromGoal(null)).toBe("culture");
  });
});

describe("escolha da variante", () => {
  const ex = (id: string, extra: object = {}) =>
    ({ id, type: "multiple_choice", lang: "ja", prompt: { "pt-BR": "x" }, targets: [], payload: {}, answerKey: {}, ...extra }) as never;
  const lesson = {
    exercises: [ex("e1"), ex("e1.travel", { variantOf: "e1", track: "travel" }), ex("e2")],
  } as unknown as Lesson;

  it("usa a variante da trilha quando existe", () => expect(resolveExerciseId(lesson, "e1", "travel")).toBe("e1.travel"));
  it("cai no exercício base quando a trilha não tem variante", () => {
    expect(resolveExerciseId(lesson, "e1", "study")).toBe("e1");
    expect(resolveExerciseId(lesson, "e2", "travel")).toBe("e2");
  });
});
