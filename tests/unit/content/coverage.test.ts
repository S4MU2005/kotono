import { describe, expect, it } from "vitest";
import { coverage, localizedTexts } from "@/modules/content/coverage";

describe("cobertura de tradução do conteúdo", () => {
  const sample = {
    title: { "pt-BR": "Olá", en: "Hello" },
    blocks: [{ text: { "pt-BR": "Bom dia" } }, { nested: { label: { "pt-BR": "x", en: "x" } } }],
    other: "não localizado",
  };
  it("encontra todos os textos localizados", () => {
    expect(localizedTexts(sample)).toHaveLength(3);
  });
  it("conta o que existe em inglês", () => {
    expect(coverage(sample, "en")).toEqual({ total: 3, translated: 2, ratio: 2 / 3 });
  });
  it("português é sempre 100%", () => {
    expect(coverage(sample, "pt-BR").ratio).toBe(1);
  });
});
