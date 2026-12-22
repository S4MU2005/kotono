import { describe, expect, it } from "vitest";
import { memoryKey, processAttempt, processSelfCheck, type LearningRepo, type MemoryKey } from "@/server/learning/process-attempt";
import type { ExerciseDefinition } from "@/modules/content/schema";
import type { MemoryCard } from "@/modules/learning/memory";

const L = (s: string) => ({ "pt-BR": s });
const NOW = new Date("2026-01-01T12:00:00Z");

function fakeRepo() {
  const state = {
    attempts: [] as { exerciseId: string; correct: boolean }[],
    errors: [] as { itemId: string | null; tag: string }[],
    memory: new Map<string, MemoryCard>(),
    grades: [] as string[],
  };
  const repo: LearningRepo = {
    async insertAttempt(row) {
      state.attempts.push(row);
      return { id: `att-${state.attempts.length}` };
    },
    async insertErrorEvents(rows) {
      state.errors.push(...rows);
    },
    async getMemoryCards(keys: MemoryKey[]) {
      return new Map(keys.flatMap((k) => (state.memory.has(memoryKey(k)) ? [[memoryKey(k), state.memory.get(memoryKey(k))!]] : [])));
    },
    async saveMemory(key, card, grade) {
      state.memory.set(memoryKey(key), card);
      state.grades.push(grade);
    },
  };
  return { repo, state };
}

const fill: ExerciseDefinition = {
  id: "e.fill", type: "fill_blank", lang: "ja", prompt: L("x"),
  targets: [{ itemId: "ja.g.wa", facet: "usage" }, { itemId: "ja.w.watashi", facet: "reading" }],
  payload: { before: "わたし", after: "がくせいです" },
  answerKey: { accepted: ["は"], model: "は", explanation: L("ok"), knownErrors: [{ pattern: "わ", tag: "particle.wa_ha", feedback: L("は") }] },
};

describe("processAttempt", () => {
  it("acerto na primeira tentativa: grava tentativa e cria memória good para cada faceta", async () => {
    const { repo, state } = fakeRepo();
    const r = await processAttempt(repo, fill, { answer: { text: "は" }, timeMs: 5000, hintsUsed: 0, attemptNumber: 1 }, NOW);
    expect(r.correct).toBe(true);
    expect(r.grade).toBe("good");
    expect(state.attempts).toHaveLength(1);
    expect(state.memory.size).toBe(2);
    expect(state.errors).toHaveLength(0);
  });

  it("erro conhecido: grava as tags e dá again", async () => {
    const { repo, state } = fakeRepo();
    const r = await processAttempt(repo, fill, { answer: { text: "wa" }, timeMs: 5000, hintsUsed: 0, attemptNumber: 1 }, NOW);
    expect(r.grade).toBe("again");
    expect(state.errors.map((e) => e.tag)).toContain("particle.wa_ha");
    expect(state.errors.find((e) => e.tag === "particle.wa_ha")?.itemId).toBe("ja.g.wa");
    expect(state.errors.find((e) => e.tag.startsWith("miss:ja.w.watashi"))?.itemId).toBe("ja.w.watashi");
  });

  it("segunda tentativa no mesmo exercício não mexe no FSRS de novo", async () => {
    const { repo, state } = fakeRepo();
    await processAttempt(repo, fill, { answer: { text: "wa" }, timeMs: 5000, hintsUsed: 0, attemptNumber: 1 }, NOW);
    const before = state.grades.length;
    const r = await processAttempt(repo, fill, { answer: { text: "は" }, timeMs: 5000, hintsUsed: 0, attemptNumber: 2 }, NOW);
    expect(r.grade).toBeNull();
    expect(state.grades.length).toBe(before);
    expect(state.attempts).toHaveLength(2);
  });

  it("resposta em formato inválido gera erro e não grava nada", async () => {
    const { repo, state } = fakeRepo();
    await expect(processAttempt(repo, fill, { answer: { optionId: "a" }, timeMs: 1, hintsUsed: 0, attemptNumber: 1 }, NOW)).rejects.toThrow();
    expect(state.attempts).toHaveLength(0);
  });

  it("produção livre não reconhecida espera a autoavaliação; \"igual\" vale hard", async () => {
    const prod: ExerciseDefinition = {
      id: "e.prod", type: "sentence_production", lang: "ja", prompt: L("x"), targets: [{ itemId: "ja.g.wa", facet: "usage" }],
      payload: { task: L("x") }, answerKey: { accepted: ["がくせいです"], model: "がくせいです", explanation: L("ok") },
    };
    const { repo, state } = fakeRepo();
    const r = await processAttempt(repo, prod, { answer: { text: "だいがくせいです" }, timeMs: 1, hintsUsed: 0, attemptNumber: 1 }, NOW);
    expect(r.needsSelfCheck).toBe(true);
    expect(state.memory.size).toBe(0);
    expect(await processSelfCheck(repo, prod, true, NOW)).toBe("hard");
    expect(state.memory.size).toBe(1);
  });

  it("refazer uma produção livre não agenda a memória duas vezes", async () => {
    const prod: ExerciseDefinition = {
      id: "e.prod2", type: "sentence_production", lang: "ja", prompt: L("x"), targets: [{ itemId: "ja.g.wa", facet: "usage" }],
      payload: { task: L("x") }, answerKey: { accepted: ["がくせいです"], model: "がくせいです", explanation: L("ok") },
    };
    const { repo, state } = fakeRepo();
    const answer = { text: "だいがくせいです" };
    await processAttempt(repo, prod, { answer, timeMs: 1, hintsUsed: 0, attemptNumber: 1 }, NOW);
    expect(await processSelfCheck(repo, prod, false, NOW, 1)).toBe("again");
    const card = state.memory.get("ja.g.wa|usage");
    const again = await processAttempt(repo, prod, { answer, timeMs: 1, hintsUsed: 0, attemptNumber: 2 }, NOW);
    expect(again.needsSelfCheck).toBe(true);
    expect(await processSelfCheck(repo, prod, true, NOW, 2)).toBeNull();
    expect(state.grades).toEqual(["again"]);
    expect(state.memory.get("ja.g.wa|usage")).toBe(card);
  });

  it("erro conhecido e, ao refazer, resposta livre: a autoavaliação também não conta", async () => {
    const prod: ExerciseDefinition = {
      id: "e.prod3", type: "sentence_production", lang: "ja", prompt: L("x"), targets: [{ itemId: "ja.g.wa", facet: "usage" }],
      payload: { task: L("x") },
      answerKey: { accepted: ["がくせいです"], model: "がくせいです", explanation: L("ok"), knownErrors: [{ pattern: "がくせい", tag: "copula.missing", feedback: L("です") }] },
    };
    const { repo, state } = fakeRepo();
    await processAttempt(repo, prod, { answer: { text: "がくせい" }, timeMs: 1, hintsUsed: 0, attemptNumber: 1 }, NOW);
    await processAttempt(repo, prod, { answer: { text: "だいがくせいです" }, timeMs: 1, hintsUsed: 0, attemptNumber: 2 }, NOW);
    await processSelfCheck(repo, prod, true, NOW, 2);
    expect(state.grades).toEqual(["again"]);
  });
});
