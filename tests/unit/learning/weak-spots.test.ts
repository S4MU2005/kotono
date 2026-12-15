import { describe, expect, it } from "vitest";
import { weakSpots } from "@/modules/learning/weak-spots";

const now = new Date("2026-03-10T12:00:00Z");
const at = (d: number) => new Date(now.getTime() - d * 86_400_000).toISOString();
const text = (id: string) => ({ "ja.kana.sa": "さ" })[id] ?? null;

describe("weakSpots", () => {
  it("tag de erro conhecida 3x em 7 dias vira ponto fraco com nome em português", () => {
    const e = (d: number) => ({ tag: "particle.wa_ha", itemId: "ja.g.wa-desu", createdAt: at(d) });
    expect(weakSpots([e(1), e(2)], now, text)).toEqual([]);
    const r = weakSpots([e(1), e(2), e(3)], now, text);
    expect(r[0]).toMatchObject({ key: "particle.wa_ha", count: 3, itemIds: ["ja.g.wa-desu"] });
    expect(r[0].label).toContain("は");
  });
  it("erro de item+habilidade só conta a partir de 3 vezes", () => {
    const e = (d: number) => ({ tag: "miss:ja.kana.sa:reading", itemId: "ja.kana.sa", createdAt: at(d) });
    expect(weakSpots([e(1), e(2)], now, text)).toEqual([]);
    expect(weakSpots([e(1), e(2), e(3)], now, text)[0].label).toBe("さ · leitura");
  });
  it("ignora erros com mais de 7 dias", () => {
    const r = weakSpots([{ tag: "particle.wa_ha", itemId: null, createdAt: at(8) }, { tag: "particle.wa_ha", itemId: null, createdAt: at(9) }], now, text);
    expect(r).toEqual([]);
  });
});
