import { describe, expect, it } from "vitest";
import { contrastRatio } from "@/modules/design/contrast";
import { ACCENT_PAIRS, tokens, TEXT_TOKENS, SURFACE_TOKENS } from "@/modules/design/tokens";

describe("contrastRatio", () => {
  it("preto sobre branco é 21:1", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 1);
  });
  it("é simétrico", () => {
    expect(contrastRatio("#2F4A8A", "#F6F7F9")).toBeCloseTo(
      contrastRatio("#F6F7F9", "#2F4A8A"),
      5,
    );
  });
  it("aceita hex de 3 dígitos", () => {
    expect(contrastRatio("#000", "#fff")).toBeCloseTo(21, 1);
  });
});

describe("tokens de cor atendem WCAG AA (4,5:1)", () => {
  for (const theme of ["light", "dark"] as const) {
    for (const text of TEXT_TOKENS) {
      for (const surface of SURFACE_TOKENS) {
        it(`${theme}: ${text} sobre ${surface}`, () => {
          const ratio = contrastRatio(tokens[theme][text], tokens[theme][surface]);
          expect(ratio).toBeGreaterThanOrEqual(4.5);
        });
      }
    }
  }
});

describe("pares de destaque (cabeçalho por idioma, botões) atendem AA", () => {
  for (const theme of ["light", "dark"] as const) {
    for (const pair of ACCENT_PAIRS) {
      it(`${theme}: ${pair.text} sobre ${pair.background}`, () => {
        const fg = pair.text === "white" ? (theme === "light" ? "#FFFFFF" : tokens[theme].paper) : tokens[theme][pair.text];
        expect(contrastRatio(fg, tokens[theme][pair.background])).toBeGreaterThanOrEqual(4.5);
      });
    }
  }
});
