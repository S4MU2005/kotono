import { describe, expect, it } from "vitest";
import { compareAnswer, type DiffPart } from "@/modules/exercises/answer-diff";
import { evaluateExercise } from "@/modules/exercises/evaluate";
import { textLang, textRuns } from "@/modules/exercises/text-lang";
import { expandPattern } from "@/modules/exercises/text-match";
import type { TextKey } from "@/modules/content/schema";
import { courses } from "../../../content";

const show = (parts: DiffPart[]) => parts.map((p) => (p.differs ? `[${p.text}]` : p.text)).join("");
const key = (accepted: string[], model = accepted[0], script?: "katakana") => ({ accepted, model, script });

describe("compareAnswer: japonês", () => {
  it("marca só a partícula trocada", () => {
    const c = compareAnswer("ja", "わたしわがくせいです", key(["わたしはがくせいです"]));
    expect(show(c.given)).toBe("わたし[わ]がくせいです");
    expect(show(c.expected)).toBe("わたし[は]がくせいです");
  });
  it("compara com a variante aceita mais próxima, não só com o modelo", () => {
    const c = compareAnswer("ja", "がくせいれす", key(["(わたしは)がくせいです"], "わたしはがくせいです"));
    expect(show(c.given)).toBe("がくせい[れ]す");
    expect(show(c.expected)).toBe("がくせい[で]す");
  });
  it("marca o que falta só na resposta certa", () => {
    const c = compareAnswer("ja", "がくせです", key(["がくせいです"]));
    expect(show(c.given)).toBe("がくせです");
    expect(show(c.expected)).toBe("がくせ[い]です");
  });
  it("não marca pontuação, silabário nem alongamento equivalentes", () => {
    const c = compareAnswer("ja", "こうひいをくだしい。", key(["コーヒーをください"]));
    expect(show(c.given)).toBe("こうひいをくだ[し]い");
    expect(show(c.expected)).toBe("コーヒーをくだ[さ]い");
  });
  it("com katakana obrigatório, compara no mesmo silabário", () => {
    const c = compareAnswer("ja", "コーヒ", key(["コーヒー"], "コーヒー", "katakana"));
    expect(show(c.expected)).toBe("コーヒ[ー]");
  });
  it("romaji que sobrou vira kana antes de comparar", () => {
    expect(show(compareAnswer("ja", "watashiwa", key(["わたしは"])).given)).toBe("わたし[わ]");
  });
  it("respostas distantes aparecem inteiras, sem marca, com o modelo", () => {
    const c = compareAnswer("ja", "さようなら", key(["{おはよう|おっす}"], "おはよう"));
    expect(c).toEqual({ given: [{ text: "さようなら", differs: false }], expected: [{ text: "おはよう", differs: false }], marked: false });
  });
});

describe("compareAnswer: coreano", () => {
  it("marca a sílaba inteira quando muda um jamo", () => {
    const c = compareAnswer("ko", "저는 학셍이에요", key(["저는 학생이에요."]));
    expect(show(c.given)).toBe("저는 학[셍]이에요");
    expect(show(c.expected)).toBe("저는 학[생]이에요");
  });
  it("nunca marca espaçamento", () => {
    const c = compareAnswer("ko", "저는학생이예요", key(["저는 학생이에요"]));
    expect(show(c.given)).toBe("저는학생이[예]요");
    expect(show(c.expected)).toBe("저는 학생이[에]요");
  });
});

describe("todo o conteúdo", () => {
  const all = courses.flatMap((c) => c.units.flatMap((u) => u.lessons.flatMap((l) => l.exercises)));

  it("nenhuma variante aceita recebe marca", () => {
    for (const ex of all) {
      if (!("accepted" in ex.answerKey)) continue;
      const k = ex.answerKey as TextKey;
      // Amostra: até ~15 variantes por exercício (o maior gabarito tem quase 200).
      const variants = k.accepted.flatMap(expandPattern).filter(Boolean);
      const step = Math.ceil(variants.length / 15);
      for (const v of variants.filter((_, i) => i % step === 0)) {
        expect(compareAnswer(ex.lang, v, k).marked, `${ex.id}: ${v}`).toBe(false);
      }
    }
  });

  it("toda correção traz como marcar a tela: solução ou comparação", () => {
    for (const ex of all) {
      const typed = "accepted" in ex.answerKey;
      const wrong: unknown = typed
        ? { text: "zzz" }
        : ex.type === "word_order" ? { order: [] }
        : ex.type === "match_pairs" ? { pairs: {} }
        : ex.type === "error_identification" ? { index: 99 }
        : ex.type === "roleplay" ? { choices: {} }
        : { optionId: "nenhuma" };
      const e = evaluateExercise(ex, wrong);
      expect(typed ? e.comparison : e.solution, ex.id).toBeDefined();
      if (!typed) expect(evaluateExercise(ex, e.solution).correct, ex.id).toBe(true);
      if (e.say) expect(textLang(e.say, ex.lang), ex.id).toBe(ex.lang);
    }
  });
});

describe("textRuns", () => {
  it("separa os trechos na língua-alvo sem perder texto", () => {
    const text = "Marca o tópico (저는 학생), como は em japonês.";
    const runs = textRuns(text, "ko");
    expect(runs.map((r) => r.text).join("")).toBe(text);
    expect(runs.filter((r) => r.lang)).toEqual([{ text: "저는 학생", lang: "ko" }, { text: "は", lang: "ja" }]);
  });
});

describe("textLang", () => {
  it("romaji e português não usam a fonte da língua-alvo", () => {
    expect(textLang("ki", "ja")).toBeUndefined();
    expect(textLang("eu sou professor (せんせい)", "ja")).toBeUndefined();
  });
  it("kana, kanji e Hangul usam", () => {
    expect(textLang("すし", "ja")).toBe("ja");
    expect(textLang("学生です", "ja")).toBe("ja");
    expect(textLang("안녕하세요.", "ko")).toBe("ko");
  });
});
