import { describe, expect, it } from "vitest";
import { evaluateExercise, parseAnswer } from "@/modules/exercises/evaluate";
import { publicExercise } from "@/modules/exercises/public";
import type { ExerciseDefinition } from "@/modules/content/schema";

const L = (s: string) => ({ "pt-BR": s });
const target = [{ itemId: "ja.w.sushi", facet: "meaning_recognition" as const }];

const mc: ExerciseDefinition = {
  id: "e.mc", type: "multiple_choice", lang: "ja", prompt: L("O que significa?"), targets: target,
  payload: { question: "すし", questionLang: "ja", options: [{ id: "a", text: "sushi" }, { id: "b", text: "cadeira" }] },
  answerKey: { correct: "a", explanation: L("すし = sushi."), byOption: { b: L("Cadeira é いす.") } },
};

describe("escolha (múltipla escolha, áudio, caractere)", () => {
  it("acerto", () => {
    const r = evaluateExercise(mc, { optionId: "a" });
    expect(r.correct).toBe(true);
    expect(r.score).toBe(1);
    expect(r.explanation).toBe("すし = sushi.");
  });
  it("erro usa o feedback da opção escolhida e marca tag do item", () => {
    const r = evaluateExercise(mc, { optionId: "b" });
    expect(r.correct).toBe(false);
    expect(r.explanation).toContain("いす");
    expect(r.errorTags).toContain("miss:ja.w.sushi:meaning_recognition");
  });
});

const fill: ExerciseDefinition = {
  id: "e.fill", type: "fill_blank", lang: "ja", prompt: L("Complete"), targets: target,
  payload: { before: "わたし", after: "がくせいです。" },
  answerKey: {
    accepted: ["は"], model: "は", explanation: L("は marca o tópico."),
    knownErrors: [{ pattern: "わ", tag: "particle.wa_ha", feedback: L("Soa wa, mas escreve-se は.") }],
  },
};

describe("respostas digitadas", () => {
  it("aceita", () => {
    expect(evaluateExercise(fill, { text: "は" }).correct).toBe(true);
  });
  it("erro conhecido traz tag e feedback específico", () => {
    const r = evaluateExercise(fill, { text: "wa" });
    expect(r.correct).toBe(false);
    expect(r.errorTags).toContain("particle.wa_ha");
    expect(r.explanation).toContain("escreve-se は");
    expect(r.correctAnswer).toBe("は");
  });

  const production: ExerciseDefinition = {
    id: "e.prod", type: "sentence_production", lang: "ja", prompt: L("Apresente-se"), targets: target,
    payload: { task: L("Diga que é estudante") },
    answerKey: { accepted: ["(わたしは)がくせいです"], model: "わたしはがくせいです。", explanation: L("〜です afirma.") },
  };
  it("produção livre desconhecida pede autoavaliação em vez de marcar errado", () => {
    const r = evaluateExercise(production, { text: "わたしはだいがくせいです" });
    expect(r.correct).toBe(false);
    expect(r.needsSelfCheck).toBe(true);
    expect(r.correctAnswer).toBe("わたしはがくせいです。");
  });

  const dictation: ExerciseDefinition = {
    id: "e.dict", type: "dictation", lang: "ko", prompt: L("Escreva o que ouvir"), targets: [{ itemId: "ko.w.haksaeng", facet: "writing" }],
    payload: { audioText: "학생" },
    answerKey: { accepted: ["학생"], model: "학생", explanation: L("학생 = estudante.") },
  };
  it("ditado dá crédito parcial", () => {
    const r = evaluateExercise(dictation, { text: "하생" });
    expect(r.correct).toBe(false);
    expect(r.score).toBeGreaterThan(0.5);
    expect(r.score).toBeLessThan(1);
  });
});

describe("ordem, pares, erro e roleplay", () => {
  const order: ExerciseDefinition = {
    id: "e.order", type: "word_order", lang: "ko", prompt: L("Monte a frase"), targets: [{ itemId: "ko.w.haksaeng", facet: "usage" }],
    payload: { tokens: ["저는", "학생이에요"], translation: L("Sou estudante.") },
    answerKey: { orders: [["저는", "학생이에요"]], explanation: L("Tópico primeiro.") },
  };
  it("ordem certa e errada", () => {
    expect(evaluateExercise(order, { order: ["저는", "학생이에요"] }).correct).toBe(true);
    expect(evaluateExercise(order, { order: ["학생이에요", "저는"] }).correct).toBe(false);
  });

  const pairs: ExerciseDefinition = {
    id: "e.pairs", type: "match_pairs", lang: "ja", prompt: L("Associe"), targets: target,
    payload: {
      left: [{ id: "l1", text: "すし", lang: "ja" }, { id: "l2", text: "いす", lang: "ja" }],
      right: [{ id: "r1", text: "sushi", lang: "pt-BR" }, { id: "r2", text: "cadeira", lang: "pt-BR" }],
    },
    answerKey: { pairs: { l1: "r1", l2: "r2" }, explanation: L("ok") },
  };
  it("pares: pontuação proporcional", () => {
    expect(evaluateExercise(pairs, { pairs: { l1: "r1", l2: "r2" } }).correct).toBe(true);
    const half = evaluateExercise(pairs, { pairs: { l1: "r1", l2: "r1" } });
    expect(half.correct).toBe(false);
    expect(half.score).toBe(0.5);
  });

  const errId: ExerciseDefinition = {
    id: "e.err", type: "error_identification", lang: "ko", prompt: L("Ache o erro"), targets: [{ itemId: "ko.w.haksaeng", facet: "usage" }],
    payload: { segments: ["저는", "학생예요"], translation: L("Sou estudante.") },
    answerKey: { wrongIndex: 1, correction: "학생이에요", tag: "copula.ieyo_yeyo", explanation: L("Com 받침 usa-se 이에요.") },
  };
  it("identificar erro", () => {
    expect(evaluateExercise(errId, { index: 1 }).correct).toBe(true);
    const wrong = evaluateExercise(errId, { index: 0 });
    expect(wrong.correct).toBe(false);
    expect(wrong.errorTags).toContain("copula.ieyo_yeyo");
  });

  const role: ExerciseDefinition = {
    id: "e.role", type: "roleplay", lang: "ja", prompt: L("Converse"), targets: target,
    payload: {
      scenario: L("Evento de intercâmbio"),
      turns: [
        { speaker: "npc", name: "Yuki", text: "はじめまして。", translation: L("Prazer.") },
        { speaker: "learner", options: [{ id: "a", text: "はじめまして。" }, { id: "b", text: "さようなら。" }] },
      ],
    },
    answerKey: { correct: { "1": "a" }, explanation: L("Responda はじめまして."), byOption: { b: L("さようなら é tchau.") } },
  };
  it("roleplay", () => {
    expect(evaluateExercise(role, { choices: { "1": "a" } }).correct).toBe(true);
    const r = evaluateExercise(role, { choices: { "1": "b" } });
    expect(r.correct).toBe(false);
    expect(r.explanation).toContain("tchau");
  });
});

describe("parseAnswer", () => {
  it("valida o formato da resposta pelo tipo", () => {
    expect(parseAnswer("multiple_choice", { optionId: "a" }).success).toBe(true);
    expect(parseAnswer("multiple_choice", { text: "a" }).success).toBe(false);
    expect(parseAnswer("fill_blank", { text: "x".repeat(501) }).success).toBe(false);
  });
});

describe("publicExercise", () => {
  it("remove o gabarito", () => {
    const pub = publicExercise(fill);
    expect(JSON.stringify(pub)).not.toContain("particle.wa_ha");
    expect("answerKey" in pub).toBe(false);
  });
});

describe("idioma das explicações", () => {
  const bilingual: ExerciseDefinition = {
    ...mc,
    answerKey: { correct: "a", explanation: { "pt-BR": "すし = sushi.", en: "すし = sushi (the food)." } },
  };
  it("em inglês: veredicto e explicação em inglês", () => {
    const r = evaluateExercise(bilingual, { optionId: "a" }, "en");
    expect(r.verdict).toBe("Correct!");
    expect(r.explanation).toBe("すし = sushi (the food).");
  });
  it("sem tradução: explicação cai no português, veredicto continua em inglês", () => {
    const r = evaluateExercise(mc, { optionId: "b" }, "en");
    expect(r.verdict).toBe("Not yet.");
    expect(r.explanation).toContain("いす");
  });
  it("sem idioma informado: português", () => {
    expect(evaluateExercise(mc, { optionId: "a" }).verdict).toBe("Correto!");
  });
});

describe("registro: Qual forma usar?", () => {
  const reg: ExerciseDefinition = {
    id: "e.reg", type: "register_choice", lang: "ja", prompt: L("Qual forma usar?"),
    targets: [{ itemId: "ja.g.wa-desu", facet: "usage" }],
    payload: {
      speaker: L("Você"), listener: L("Um professor"), situation: L("Primeira aula"),
      options: [{ id: "a", text: "マリアです。" }, { id: "b", text: "マリアだよ。" }],
    },
    answerKey: { correct: "a", explanation: L("Com um professor, use です."), byOption: { b: L("だよ é casual.") } },
  };
  it("forma adequada ao contexto é correta", () => {
    expect(evaluateExercise(reg, { optionId: "a" }).correct).toBe(true);
  });
  it("forma inadequada explica o porquê do contexto e marca a tag de uso", () => {
    const r = evaluateExercise(reg, { optionId: "b" });
    expect(r.correct).toBe(false);
    expect(r.explanation).toBe("だよ é casual. Com um professor, use です.");
    expect(r.correctAnswer).toBe("マリアです。");
    expect(r.errorTags).toContain("miss:ja.g.wa-desu:usage");
  });
  it("o cliente recebe o contexto e as opções, mas não o gabarito", () => {
    const pub = publicExercise(reg);
    expect(JSON.stringify(pub)).not.toContain("だよ é casual");
    expect(pub.type === "register_choice" && pub.payload.situation["pt-BR"]).toBe("Primeira aula");
  });
});
