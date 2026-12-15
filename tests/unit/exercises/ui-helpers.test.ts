import { describe, expect, it } from "vitest";
import { isAnswerComplete } from "@/components/exercises/types";
import { seededShuffle } from "@/modules/exercises/shuffle";
import { publicExercise } from "@/modules/exercises/public";
import { courses } from "../../../content";

const all = courses.flatMap((c) => c.units.flatMap((u) => u.lessons.flatMap((l) => l.exercises)));
const find = (type: string) => publicExercise(all.find((e) => e.type === type)!);

describe("seededShuffle", () => {
  it("é estável e não perde itens", () => {
    const a = seededShuffle([1, 2, 3, 4, 5], "x");
    expect(seededShuffle([1, 2, 3, 4, 5], "x")).toEqual(a);
    expect([...a].sort()).toEqual([1, 2, 3, 4, 5]);
  });
});

describe("isAnswerComplete", () => {
  it("ordem: só com todos os tokens", () => {
    const ex = find("word_order");
    if (ex.type !== "word_order") throw new Error();
    expect(isAnswerComplete(ex, { order: ex.payload.tokens.slice(0, 1) })).toBe(false);
    expect(isAnswerComplete(ex, { order: ex.payload.tokens })).toBe(true);
  });
  it("roleplay: só com todos os turnos do aluno", () => {
    const ex = find("roleplay");
    if (ex.type !== "roleplay") throw new Error();
    const learner = ex.payload.turns.map((t, i) => (t.speaker === "learner" ? i : -1)).filter((i) => i >= 0);
    const first = { [String(learner[0])]: "x" };
    expect(isAnswerComplete(ex, { choices: first })).toBe(learner.length === 1);
  });
  it("sem resposta: incompleto", () => {
    expect(isAnswerComplete(find("multiple_choice"), null)).toBe(false);
  });
});

describe("posição da resposta certa", () => {
  it("chutar sempre a mesma posição não passa da metade dos exercícios de escolha", () => {
    const hits = [0, 0, 0, 0];
    let total = 0;
    const count = (options: { id: string }[], correct: string) => {
      total += 1;
      hits[options.findIndex((o) => o.id === correct)] += 1;
    };
    for (const ex of all) {
      const pub = publicExercise(ex);
      if (ex.type === "roleplay" && pub.type === "roleplay") {
        pub.payload.turns.forEach((turn, i) => turn.speaker === "learner" && count(turn.options, ex.answerKey.correct[String(i)]));
      } else if ("correct" in ex.answerKey && typeof ex.answerKey.correct === "string" && "options" in pub.payload) {
        count(pub.payload.options as { id: string }[], ex.answerKey.correct);
      }
    }
    expect(total).toBeGreaterThan(50);
    for (const h of hits) expect(h / total).toBeLessThan(0.5);
  });
});
