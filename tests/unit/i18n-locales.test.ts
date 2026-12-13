import { describe, expect, it } from "vitest";
import { localeFromAcceptLanguage, localeOfPath, localizePath, stripLocale } from "@/modules/i18n/locales";

describe("idioma da interface", () => {
  it("navegador em português → pt; outros → en; sem cabeçalho → pt", () => {
    expect(localeFromAcceptLanguage("pt-BR,pt;q=0.9,en;q=0.8")).toBe("pt");
    expect(localeFromAcceptLanguage("en-US,en;q=0.9")).toBe("en");
    expect(localeFromAcceptLanguage("id-ID,id;q=0.9")).toBe("en");
    expect(localeFromAcceptLanguage("en;q=0.5,pt-PT;q=0.9")).toBe("pt");
    expect(localeFromAcceptLanguage(null)).toBe("pt");
  });
  it("prefixa e remove o idioma do caminho", () => {
    expect(localizePath("/learn", "en")).toBe("/en/learn");
    expect(localizePath("/", "pt")).toBe("/pt");
    expect(localizePath("/en/learn", "pt")).toBe("/pt/learn");
    expect(localizePath("/review?mode=practice", "en")).toBe("/en/review?mode=practice");
    expect(stripLocale("/en")).toBe("/");
    expect(stripLocale("/pt/learn/ja.l1.u1.1")).toBe("/learn/ja.l1.u1.1");
    expect(stripLocale("/penguin")).toBe("/penguin");
    expect(localeOfPath("/en/vocab")).toBe("en");
    expect(localeOfPath("/entrar")).toBeNull();
  });
});
