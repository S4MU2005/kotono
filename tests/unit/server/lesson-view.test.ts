import { describe, expect, it, vi } from "vitest";

vi.mock("@/server/db/supabase-server", () => ({ createSupabaseServerClient: async () => null }));

const { catalog } = await import("@/server/content/catalog");
const { getLessonView } = await import("@/server/learning/queries");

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
  it("em português nunca avisa; em inglês avisa enquanto o conteúdo não estiver traduzido", () => {
    expect(getLessonView("ja.l1.u1.1", "pt-BR")!.usesFallback).toBe(false);
    expect(getLessonView("ja.l1.u1.1", "en")!.usesFallback).toBe(true);
  });
});
