import { describe, expect, it } from "vitest";
import { gradeAttempt, EXPECTED_MS } from "@/modules/learning/grading";
import { createMemory, reviewMemory, retrievability, type MemoryCard } from "@/modules/learning/memory";
import { competenceScores, facetStatus, retentionRate } from "@/modules/learning/mastery";
import { planDay } from "@/modules/learning/daily-plan";

const T0 = new Date("2026-01-01T12:00:00Z");
const days = (n: number) => new Date(T0.getTime() + n * 86_400_000);

describe("gradeAttempt", () => {
  const base = { type: "multiple_choice" as const, hintsUsed: 0, attemptNumber: 1, timeMs: EXPECTED_MS.multiple_choice };
  it("erro → again", () => expect(gradeAttempt({ ...base, correct: false })).toBe("again"));
  it("acerto normal → good", () => expect(gradeAttempt({ ...base, correct: true })).toBe("good"));
  it("dica → hard", () => expect(gradeAttempt({ ...base, correct: true, hintsUsed: 1 })).toBe("hard"));
  it("segunda tentativa → hard", () => expect(gradeAttempt({ ...base, correct: true, attemptNumber: 2 })).toBe("hard"));
  it("chutei → hard", () => expect(gradeAttempt({ ...base, correct: true, confidence: "guess" })).toBe("hard"));
  it("rápido e com certeza → easy", () =>
    expect(gradeAttempt({ ...base, correct: true, confidence: "sure", timeMs: EXPECTED_MS.multiple_choice * 0.3 })).toBe("easy"));
  it("rápido sem marcar certeza → good", () =>
    expect(gradeAttempt({ ...base, correct: true, timeMs: EXPECTED_MS.multiple_choice * 0.3 })).toBe("good"));
  it("autoavaliação de produção livre vale no máximo hard", () =>
    expect(gradeAttempt({ ...base, correct: true, selfChecked: true, confidence: "sure", timeMs: 100 })).toBe("hard"));
});

describe("memória FSRS", () => {
  it("cartão novo vence agora e é serializável", async () => {
    const card = await createMemory(T0);
    const copy = JSON.parse(JSON.stringify(card)) as MemoryCard;
    expect(new Date(copy.dueAt).getTime()).toBe(T0.getTime());
  });

  it("good em sequência empurra o vencimento para mais longe", async () => {
    let card = await createMemory(T0);
    const first = await reviewMemory(card, "good", T0);
    card = first.card;
    const d1 = new Date(card.dueAt).getTime() - T0.getTime();
    const second = await reviewMemory(card, "good", new Date(card.dueAt));
    const d2 = new Date(second.card.dueAt).getTime() - new Date(card.dueAt).getTime();
    expect(d1).toBeGreaterThan(0);
    expect(d2).toBeGreaterThan(d1);
  });

  it("again após aprendido traz o item de volta no mesmo dia", async () => {
    let card = (await reviewMemory(await createMemory(T0), "good", T0)).card;
    card = (await reviewMemory(card, "good", new Date(card.dueAt))).card;
    const reviewAt = new Date(card.dueAt);
    const lapse = await reviewMemory(card, "again", reviewAt);
    expect(new Date(lapse.card.dueAt).getTime() - reviewAt.getTime()).toBeLessThan(86_400_000);
    expect(lapse.card.lapses).toBe(1);
  });

  it("a probabilidade de lembrar cai com o tempo", async () => {
    const card = (await reviewMemory(await createMemory(T0), "good", T0)).card;
    const soon = await retrievability(card, days(1));
    const later = await retrievability(card, days(30));
    expect(soon).toBeGreaterThan(later);
    expect(soon).toBeLessThanOrEqual(1);
  });

  it("cartão nunca revisado tem probabilidade 0", async () => {
    expect(await retrievability(await createMemory(T0), T0)).toBe(0);
  });
});

describe("domínio e competências", () => {
  it("status: novo, aprendendo, conhecido", async () => {
    expect(facetStatus(null)).toBe("new");
    const once = (await reviewMemory(await createMemory(T0), "good", T0)).card;
    expect(facetStatus(once)).toBe("learning");
    const twice = (await reviewMemory(once, "good", new Date(once.dueAt))).card;
    expect(facetStatus(twice)).toBe("known");
  });

  it("competências separadas; pronúncia não medida; XP não existe aqui", async () => {
    const once = (await reviewMemory(await createMemory(T0), "good", T0)).card;
    const known = (await reviewMemory(once, "good", new Date(once.dueAt))).card;
    const scores = await competenceScores(
      [
        { facet: "reading", card: known },
        { facet: "meaning_recognition", card: once },
        { facet: "listening", card: null },
      ],
      new Date(known.lastReviewAt as string),
    );
    expect(scores.reading.score).toBeGreaterThan(0.8);
    expect(scores.vocabulary.score).toBe(0);
    expect(scores.vocabulary.learning).toBe(1);
    expect(scores.listening.score).toBeNull();
    expect(scores.pronunciation).toEqual({ score: null, known: 0, learning: 0, measured: false });
  });

  it("retenção = revisões vencidas lembradas", () => {
    expect(retentionRate(["good", "again", "hard", "easy"])).toBe(0.75);
    expect(retentionRate([])).toBeNull();
  });
});

describe("planDay", () => {
  it("cabe no tempo: revisões até 60%, depois aula", () => {
    const plan = planDay({ dailyMinutes: 15, dueReviews: 90, nextLesson: { id: "l1", minutes: 8 }, weakSpots: [] });
    expect(plan.reviews.minutes).toBeLessThanOrEqual(9);
    expect(plan.lesson?.id).toBe("l1");
    expect(plan.overloaded).toBe(false);
  });
  it("sem revisões: aula e prática de pontos fracos", () => {
    const plan = planDay({ dailyMinutes: 15, dueReviews: 0, nextLesson: { id: "l1", minutes: 8 }, weakSpots: ["particle.wa_ha"] });
    expect(plan.reviews.count).toBe(0);
    expect(plan.practice).toEqual({ tags: ["particle.wa_ha"], minutes: 2 });
  });
  it("revisões acumuladas (mais que o dobro do tempo) → só revisões e avisa", () => {
    const plan = planDay({ dailyMinutes: 10, dueReviews: 200, nextLesson: { id: "l1", minutes: 8 }, weakSpots: [] });
    expect(plan.overloaded).toBe(true);
    expect(plan.lesson).toBeUndefined();
    expect(plan.reviews.minutes).toBe(10);
  });
});
