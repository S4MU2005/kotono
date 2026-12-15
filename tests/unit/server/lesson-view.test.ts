import { describe, expect, it, vi } from "vitest";

vi.mock("@/server/db/supabase-server", () => ({ createSupabaseServerClient: async () => null }));

const { catalog } = await import("@/server/content/catalog");
const { getLessonView, isStamped } = await import("@/server/learning/queries");

describe("getLessonView", () => {
  const lessons = catalog.courses().flatMap((c) => c.units.flatMap((u) => u.lessons));

  it("existe uma visão para cada aula", () => {
    for (const lesson of lessons) expect(getLessonView(lesson.id)).not.toBeNull();
  });

  it("nenhuma aula enviada ao navegador contém gabarito", () => {
    for (const lesson of lessons) {
      const json = JSON.stringify(getLessonView(lesson.id));
      expect(json).not.toContain("answerKey");
      expect(json).not.toContain("knownErrors");
      expect(json).not.toContain('"accepted"');
      expect(json).not.toContain('"correct"');
    }
  });

  it("inclui todos os itens usados nas introduções", () => {
    const view = getLessonView("ja.l1.u1.1")!;
    expect(Object.keys(view.items)).toEqual(expect.arrayContaining(["ja.kana.a", "ja.kana.o"]));
  });

  it("aula inexistente → null", () => {
    expect(getLessonView("nao.existe")).toBeNull();
  });
});

describe("aviso de tradução faltando", () => {
  it("com o conteúdo todo traduzido, não avisa em nenhum idioma", () => {
    for (const id of ["ja.l1.u1.1", "ko.l1.u1.a", "ja.l1.u2.8", "ko.l1.u2.a"]) {
      expect(getLessonView(id, "pt-BR")!.usesFallback, id).toBe(false);
      expect(getLessonView(id, "en")!.usesFallback, id).toBe(false);
    }
  });
});

describe("trilha do aluno na aula", () => {
  it("a trilha viagem mostra a variante de viagem com o próprio id; cultura mostra o exercício base", () => {
    const travel = getLessonView("ja.l1.u1.3", "pt-BR", "travel")!;
    expect(travel.exercises["ja.l1.u1.3.e3"].id).toBe("ja.l1.u1.3.e3.travel");
    const culture = getLessonView("ja.l1.u1.3", "pt-BR", "culture")!;
    expect(culture.exercises["ja.l1.u1.3.e3"].id).toBe("ja.l1.u1.3.e3");
  });
  it("variantes não aparecem como passos extras", () => {
    const view = getLessonView("ja.l1.u1.3", "pt-BR", "travel")!;
    expect(Object.keys(view.exercises)).not.toContain("ja.l1.u1.3.e3.travel");
  });
});

describe("carimbo", () => {
  const mission = catalog.lesson("ja.l1.u1.a")!.lesson;
  const lesson = catalog.lesson("ja.l1.u1.1")!.lesson;
  const progress = (id: string, mission: { startedAt: string; passedAt?: string } | null) => new Map([[id, { status: "completed" as const, mission }]]);
  it("aula concluída ganha carimbo", () => expect(isStamped(lesson, progress(lesson.id, null))).toBe(true));
  it("Missão concluída só ganha carimbo se aprovada", () => {
    expect(isStamped(mission, progress(mission.id, null))).toBe(false);
    expect(isStamped(mission, progress(mission.id, { startedAt: "x" }))).toBe(false);
    expect(isStamped(mission, progress(mission.id, { startedAt: "x", passedAt: "y" }))).toBe(true);
  });
  it("nenhum texto localizado chega ao navegador sem ser resolvido", () => {
    const view = getLessonView(mission.id, "en")!;
    for (const ex of Object.values(view.exercises)) if (ex.type === "multiple_choice") for (const o of ex.payload.options) expect(typeof o.text).toBe("string");
  });
});
