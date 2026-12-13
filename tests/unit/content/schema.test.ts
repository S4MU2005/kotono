import { describe, expect, it } from "vitest";
import { courseSchema, validateCourse, type Course } from "@/modules/content/schema";

function minimalCourse(): Course {
  return {
    language: "ja",
    version: 1,
    level: { id: "ja.l1", position: 1, title: { "pt-BR": "Primeiros passos" }, canDo: { "pt-BR": "Apresentar-se" } },
    items: [
      {
        id: "ja.kana.a",
        language: "ja",
        kind: "kana",
        text: "あ",
        romanization: "a",
        meaning: { "pt-BR": "som a" },
        level: 1,
        facets: ["reading", "writing", "listening"],
        examTags: ["jlpt-n5"],
        reviewedBy: null,
      },
    ],
    units: [
      {
        id: "ja.l1.u1",
        position: 1,
        title: { "pt-BR": "Prazer" },
        canDo: { "pt-BR": "Cumprimentar" },
        theme: "apresentacao",
        lessons: [
          {
            id: "ja.l1.u1.1",
            position: 1,
            title: { "pt-BR": "Vogais" },
            canDo: { "pt-BR": "Ler あ" },
            prerequisites: [],
            blocks: [
              { kind: "character_intro", itemIds: ["ja.kana.a"] },
              { kind: "exercises", exerciseIds: ["ja.l1.u1.1.e1"] },
            ],
            exercises: [
              {
                id: "ja.l1.u1.1.e1",
                type: "character_recognition",
                lang: "ja",
                prompt: { "pt-BR": "Como se lê?" },
                targets: [{ itemId: "ja.kana.a", facet: "reading" }],
                payload: { char: "あ", options: [{ id: "a", text: "a" }, { id: "o", text: "o" }] },
                answerKey: {
                  correct: "a",
                  explanation: { "pt-BR": "あ é a vogal a." },
                  byOption: { o: { "pt-BR": "お é o; あ tem a curva aberta." } },
                },
              },
            ],
          },
        ],
      },
    ],
  };
}

describe("courseSchema", () => {
  it("aceita um curso mínimo válido", () => {
    expect(courseSchema.safeParse(minimalCourse()).success).toBe(true);
    expect(validateCourse(minimalCourse())).toEqual([]);
  });

  it("rejeita texto sem pt-BR", () => {
    const c = minimalCourse();
    (c.units[0].title as Record<string, string>) = { en: "Nice to meet you" };
    expect(courseSchema.safeParse(c).success).toBe(false);
  });

  it("acusa ids duplicados", () => {
    const c = minimalCourse();
    c.items.push({ ...c.items[0] });
    expect(validateCourse(c).map((i) => i.code)).toContain("duplicate_id");
  });

  it("acusa alvo que aponta para item inexistente", () => {
    const c = minimalCourse();
    c.units[0].lessons[0].exercises[0].targets = [{ itemId: "ja.kana.zz", facet: "reading" }];
    expect(validateCourse(c).map((i) => i.code)).toContain("unknown_item");
  });

  it("acusa faceta que o item não tem", () => {
    const c = minimalCourse();
    c.units[0].lessons[0].exercises[0].targets = [{ itemId: "ja.kana.a", facet: "usage" }];
    expect(validateCourse(c).map((i) => i.code)).toContain("unknown_facet");
  });

  it("acusa bloco que aponta para exercício inexistente", () => {
    const c = minimalCourse();
    c.units[0].lessons[0].blocks[1] = { kind: "exercises", exerciseIds: ["nao-existe"] };
    expect(validateCourse(c).map((i) => i.code)).toContain("unknown_exercise");
  });

  it("acusa exercício que nenhum bloco usa", () => {
    const c = minimalCourse();
    c.units[0].lessons[0].blocks = [{ kind: "character_intro", itemIds: ["ja.kana.a"] }];
    expect(validateCourse(c).map((i) => i.code)).toContain("unused_exercise");
  });

  it("acusa opção correta inexistente", () => {
    const c = minimalCourse();
    const ex = c.units[0].lessons[0].exercises[0];
    if (ex.type === "character_recognition") ex.answerKey.correct = "zz";
    expect(validateCourse(c).map((i) => i.code)).toContain("bad_answer_key");
  });
});

describe("variantes por trilha", () => {
  function withVariant(patch: Record<string, unknown>) {
    const c = minimalCourse();
    const base = c.units[0].lessons[0].exercises[0];
    c.units[0].lessons[0].exercises.push({ ...base, id: "ja.l1.u1.1.e1.travel", variantOf: base.id, track: "travel", ...patch } as typeof base);
    return c;
  }

  it("variante válida: mesmos alvos, não precisa de bloco próprio", () => {
    expect(validateCourse(withVariant({}))).toEqual([]);
  });
  it("variante de exercício inexistente", () => {
    expect(validateCourse(withVariant({ variantOf: "nao.existe" })).map((i) => i.code)).toContain("bad_variant");
  });
  it("variante com alvos diferentes", () => {
    const c = withVariant({ targets: [{ itemId: "ja.kana.a", facet: "writing" }] });
    expect(validateCourse(c).map((i) => i.code)).toContain("bad_variant");
  });
  it("variante sem trilha ou trilha sem variante", () => {
    expect(validateCourse(withVariant({ track: undefined })).map((i) => i.code)).toContain("bad_variant");
    const c = minimalCourse();
    (c.units[0].lessons[0].exercises[0] as { track?: string }).track = "travel";
    expect(validateCourse(c).map((i) => i.code)).toContain("bad_variant");
  });
  it("duas variantes da mesma trilha para o mesmo exercício", () => {
    const c = withVariant({});
    const v = c.units[0].lessons[0].exercises[1];
    c.units[0].lessons[0].exercises.push({ ...v, id: "ja.l1.u1.1.e1.travel2" });
    expect(validateCourse(c).map((i) => i.code)).toContain("bad_variant");
  });
});
