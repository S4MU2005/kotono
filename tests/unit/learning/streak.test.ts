import { describe, expect, it } from "vitest";
import { dayStreak, localDayKey, startOfLocalDayAfter } from "@/modules/learning/streak";

const SP = "America/Sao_Paulo";

describe("localDayKey", () => {
  it("23h em São Paulo ainda é o mesmo dia (em UTC já seria o seguinte)", () => {
    expect(localDayKey(new Date("2026-03-11T02:30:00Z"), SP)).toBe("2026-03-10");
  });
});

describe("dayStreak", () => {
  const now = new Date("2026-03-12T15:00:00Z"); // 12h em SP, dia 12
  it("sem estudo: 0", () => expect(dayStreak([], SP, now)).toBe(0));
  it("estudou hoje, ontem e anteontem: 3", () => {
    const d = ["2026-03-12T13:00:00Z", "2026-03-11T22:00:00Z", "2026-03-10T12:00:00Z"].map((s) => new Date(s));
    expect(dayStreak(d, SP, now)).toBe(3);
  });
  it("ainda não estudou hoje, mas estudou ontem: a sequência continua (1)", () => {
    expect(dayStreak([new Date("2026-03-11T22:00:00Z")], SP, now)).toBe(1);
  });
  it("buraco de um dia quebra a sequência", () => {
    const d = ["2026-03-12T13:00:00Z", "2026-03-10T12:00:00Z"].map((s) => new Date(s));
    expect(dayStreak(d, SP, now)).toBe(1);
  });
  it("estudo às 23h30 de SP conta para o dia certo", () => {
    const d = ["2026-03-12T13:00:00Z", "2026-03-12T02:30:00Z"].map((s) => new Date(s)); // dia 12 e dia 11 (23h30)
    expect(dayStreak(d, SP, now)).toBe(2);
  });
});

describe("startOfLocalDayAfter", () => {
  it("meia-noite de amanhã em SP", () => {
    expect(startOfLocalDayAfter(new Date("2026-03-12T15:00:00Z"), SP, 1).toISOString()).toBe("2026-03-13T03:00:00.000Z");
  });
});
