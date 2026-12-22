import { describe, expect, it } from "vitest";
import { courses } from "../../../content";
import { normalizeSearch, searchNotes } from "@/modules/learning/notes";
import { pickText } from "@/modules/i18n/content";
import { openedNotes } from "@/server/learning/notes";

const ja = courses.find((c) => c.language === "ja")!;
const ko = courses.find((c) => c.language === "ko")!;
const everything = { has: () => true };
const pt = (t: Parameters<typeof pickText>[0]) => pickText(t, "pt-BR");

describe("caderno", () => {
  it("só aulas abertas, sem as que não têm o que consultar", () => {
    expect(openedNotes(ja, new Set(["ja.l1.u1.3", "ja.l1.u1.a"])).map((n) => n.id)).toEqual(["ja.l1.u1.3"]);
    expect(openedNotes(ja, new Set())).toEqual([]);
  });

  it("nenhum exercício nem gabarito vai junto", () => {
    for (const c of [ja, ko]) expect(JSON.stringify(openedNotes(c, everything))).not.toMatch(/answerKey|"exercises"|speechAccept|exerciseIds/);
  });

  it("normaliza acentos latinos, mas não dakuten nem Hangul", () => {
    expect(normalizeSearch(" Gramática Sō ")).toBe("gramatica so");
    expect(normalizeSearch("が")).toBe("が");
    expect(normalizeSearch("한국")).toBe("한국");
  });

  it("acha por romaji, por tradução sem acento e pela regra", () => {
    const notes = openedNotes(ja, everything);
    const words = (q: string) => searchNotes(notes, q, pt).flatMap((n) => n.words.map((w) => w.text));
    expect(words("sushi")).toContain("すし");
    expect(words("guarda-chuva")).toContain("かさ");
    expect(searchNotes(notes, "じゃないです", pt).some((n) => n.grammar.length > 0)).toBe(true);
    expect(searchNotes(notes, "xyzxyz", pt)).toEqual([]);
    expect(searchNotes(notes, "  ", pt)).toBe(notes);
  });

  it("か não traz が", () => {
    const chars = searchNotes(openedNotes(ja, new Set(["ja.l1.u1.2", "ja.l1.u1.5"])), "が", pt).flatMap((n) => n.characters.map((c) => c.text));
    expect(chars).toEqual(["が"]);
  });
});
