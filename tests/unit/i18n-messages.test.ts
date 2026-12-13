import { describe, expect, it } from "vitest";
import { en } from "@/modules/i18n/messages/en";
import { pt } from "@/modules/i18n/messages/pt";
import { format } from "@/modules/i18n/messages";

function leaves(obj: object, prefix = ""): [string, string][] {
  return Object.entries(obj).flatMap(([k, v]) =>
    typeof v === "string" ? [[`${prefix}${k}`, v] as [string, string]] : leaves(v as object, `${prefix}${k}.`),
  );
}

describe("textos da interface", () => {
  const ptLeaves = new Map(leaves(pt));
  const enLeaves = new Map(leaves(en));

  it("inglês e português têm exatamente as mesmas chaves", () => {
    expect([...enLeaves.keys()].sort()).toEqual([...ptLeaves.keys()].sort());
  });

  it("nenhum texto vazio", () => {
    for (const [key, value] of [...ptLeaves, ...enLeaves]) expect(value.trim(), key).not.toBe("");
  });

  it("as variáveis {x} batem entre os idiomas", () => {
    const vars = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    for (const [key, value] of ptLeaves) expect(vars(enLeaves.get(key)!), key).toEqual(vars(value));
  });

  it("o inglês não ficou com texto em português (acentos típicos)", () => {
    // Exceções: nomes de idiomas escritos no próprio idioma ("Português").
    const allowed = new Set(["onboarding.instruction.pt-BR"]);
    for (const [key, value] of enLeaves) {
      if (allowed.has(key)) continue;
      expect(value, key).not.toMatch(/[ãõçáéíóúâêô]/i);
    }
  });

  it("format troca as variáveis e mantém as desconhecidas", () => {
    expect(format("{count} dias e {x}", { count: 3 })).toBe("3 dias e {x}");
  });
});
