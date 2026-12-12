import { describe, expect, it } from "vitest";
import { expandPattern, matchTextAnswer, normalizeAnswer, similarity } from "@/modules/exercises/text-match";
import type { TextKey } from "@/modules/content/schema";

const explanation = { "pt-BR": "x" };

describe("expandPattern", () => {
  it("expande trechos opcionais", () => {
    expect(expandPattern("(わたしは)がくせいです").sort()).toEqual(["がくせいです", "わたしはがくせいです"].sort());
  });
  it("expande alternativas", () => {
    expect(expandPattern("{저는|제가} 학생이에요").sort()).toEqual(["저는 학생이에요", "제가 학생이에요"].sort());
  });
  it("combina opcionais e alternativas", () => {
    expect(expandPattern("(a){b|c}")).toHaveLength(4);
  });
});

describe("normalizeAnswer", () => {
  it("japonês: converte romaji, tira espaços e pontuação", () => {
    expect(normalizeAnswer("ja", " gakusei desu. ")).toBe("がくせいです");
    expect(normalizeAnswer("ja", "がくせい です。")).toBe("がくせいです");
  });
  it("japonês: katakana e romaji equivalem ao hiragana (até a unidade de katakana)", () => {
    expect(normalizeAnswer("ja", "ブラジルじん")).toBe(normalizeAnswer("ja", "burajirujin"));
  });
  it("japonês: kanji passam intactos", () => {
    expect(normalizeAnswer("ja", "日本")).toBe("日本");
  });
  it("japonês: largura total vira normal", () => {
    expect(normalizeAnswer("ja", "ＡＢＣ")).toBe(normalizeAnswer("ja", "abc"));
  });
  it("coreano: mantém espaço simples, tira pontuação", () => {
    expect(normalizeAnswer("ko", "  저는   학생이에요. ")).toBe("저는 학생이에요");
  });
});

describe("matchTextAnswer", () => {
  const jaKey: TextKey = {
    accepted: ["(わたしは)がくせいです"],
    model: "わたしはがくせいです。",
    explanation,
    knownErrors: [{ pattern: "(わたしわ)がくせいです", tag: "particle.wa_ha", feedback: { "pt-BR": "A partícula se escreve は." } }],
  };

  it("aceita romaji com espaço e ponto", () => {
    expect(matchTextAnswer("ja", "gakusei desu.", jaKey).kind).toBe("accepted");
  });
  it("aceita a forma com tópico", () => {
    expect(matchTextAnswer("ja", "わたしはがくせいです", jaKey).kind).toBe("accepted");
  });
  it("reconhece erro conhecido com tag", () => {
    const r = matchTextAnswer("ja", "わたしわがくせいです", jaKey);
    expect(r.kind).toBe("known_error");
    if (r.kind === "known_error") expect(r.tag).toBe("particle.wa_ha");
  });
  it("resposta desconhecida", () => {
    expect(matchTextAnswer("ja", "せんせいです", jaKey).kind).toBe("unknown");
  });

  const koKey: TextKey = { accepted: ["저는 학생이에요"], model: "저는 학생이에요.", explanation };

  it("coreano: espaçamento diferente é aceito com observação", () => {
    const r = matchTextAnswer("ko", "저는학생이에요", koKey);
    expect(r.kind).toBe("accepted");
    if (r.kind === "accepted") expect(r.note).toMatch(/espaçamento/i);
  });

  it("forma pouco natural é aceita com observação", () => {
    const key: TextKey = { ...koKey, unnatural: [{ pattern: "나는 학생이에요", note: { "pt-BR": "나는 é casual." } }] };
    const r = matchTextAnswer("ko", "나는 학생이에요", key);
    expect(r.kind).toBe("unnatural");
  });
});

describe("similarity", () => {
  it("é 1 para textos iguais", () => {
    expect(similarity("ja", "すし", "すし")).toBe(1);
  });
  it("coreano compara por jamo: 받침 faltando é quase igual", () => {
    const s = similarity("ko", "학생", "하생");
    expect(s).toBeGreaterThan(0.8);
    expect(s).toBeLessThan(1);
  });
});
