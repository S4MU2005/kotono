import { describe, expect, it } from "vitest";
import { matchTextAnswer } from "@/modules/exercises/text-match";
import { evaluateExercise } from "@/modules/exercises/evaluate";
import { publicExercise } from "@/modules/exercises/public";
import { validateCourse, type Course, type ExerciseDefinition, type TextKey } from "@/modules/content/schema";

const L = (s: string) => ({ "pt-BR": s });
const loose: TextKey = { accepted: ["コーヒー"], model: "コーヒー", explanation: L("x") };
const strict: TextKey = { ...loose, script: "katakana" };
const kind = (input: string, key: TextKey) => matchTextAnswer("ja", input, key).kind;

describe("resposta que precisa ser em katakana", () => {
  it("aceita katakana e romaji com hífen para o som longo", () => {
    expect(kind("コーヒー", strict)).toBe("accepted");
    expect(kind("ko-hi-", strict)).toBe("accepted");
  });
  it("hiragana recebe uma explicação própria, não um erro genérico", () => {
    for (const input of ["こーひー", "こおひい", "こうひい"]) expect(kind(input, strict)).toBe("wrong_script");
  });
  it("sem o som longo, é outra palavra", () => {
    expect(kind("コヒ", strict)).toBe("unknown");
  });
  it("marca o erro de silabário para as revisões", () => {
    const ex: ExerciseDefinition = { id: "k", type: "dictation", lang: "ja", prompt: L("x"), targets: [], payload: { audioText: "コーヒー" }, answerKey: strict };
    const r = evaluateExercise(ex, { text: "こーひー" });
    expect(r.correct).toBe(false);
    expect(r.errorTags).toContain("script.katakana");
    expect(r.explanation).toContain("katakana");
    expect(publicExercise(ex).script).toBe("katakana");
  });
});

describe("resposta sem exigência de silabário", () => {
  it("aceita qualquer jeito de escrever o som longo", () => {
    for (const input of ["コーヒー", "こーひー", "こおひい", "こうひい", "ko-hi-"]) expect(kind(input, loose)).toBe("accepted");
  });
  it("não aceita outra vogal no lugar do ー", () => {
    expect(kind("こあひい", loose)).toBe("unknown");
  });
});

describe("validação do conteúdo", () => {
  const course = (accepted: string[], model: string): Course => ({
    language: "ja", version: 1, level: { id: "l", position: 1, title: L("x"), canDo: L("x") },
    items: [{ id: "i", language: "ja", kind: "word", text: "コーヒー", meaning: L("café"), level: 1, facets: ["writing"], reviewedBy: null }],
    units: [{
      id: "u", position: 1, title: L("x"), canDo: L("x"), theme: "x",
      lessons: [{
        id: "a", position: 1, title: L("x"), canDo: L("x"), prerequisites: [], blocks: [{ kind: "exercises", exerciseIds: ["e"] }],
        exercises: [{ id: "e", type: "contextual_translation", lang: "ja", prompt: L("x"), targets: [{ itemId: "i", facet: "writing" }], payload: { situation: L("x"), source: L("x") }, answerKey: { accepted, model, explanation: L("x"), script: "katakana" } }],
      }],
    }],
  });
  it("aceita gabarito só em katakana", () => {
    expect(validateCourse(course(["コーヒー"], "コーヒー。"))).toEqual([]);
  });
  it("recusa gabarito misto, que o aluno não conseguiria digitar", () => {
    expect(validateCourse(course(["コーヒーを ください"], "コーヒーを ください")).map((i) => i.code)).toContain("bad_answer_key");
  });
});

describe("textos no idioma das explicações", () => {
  const ex: ExerciseDefinition = {
    id: "m", type: "multiple_choice", lang: "ja", prompt: L("x"), targets: [],
    payload: { question: { "pt-BR": "água", en: "water" }, questionLang: "pt-BR", options: [{ id: "a", text: { "pt-BR": "sim", en: "yes" } }, { id: "b", text: "みず" }] },
    answerKey: { correct: "a", explanation: L("x") },
  };
  it("chegam ao navegador já resolvidos, com queda para o português", () => {
    const en = publicExercise(ex, { locale: "en" });
    const pt = publicExercise(ex);
    expect(en.type === "multiple_choice" && [en.payload.question, ...en.payload.options.map((o) => o.text)].sort()).toEqual(["water", "yes", "みず"]);
    expect(pt.type === "multiple_choice" && pt.payload.question).toBe("água");
  });
  it("a resposta certa no feedback também vem traduzida", () => {
    expect(evaluateExercise(ex, { optionId: "b" }, "en").correctAnswer).toBe("yes");
  });
});
