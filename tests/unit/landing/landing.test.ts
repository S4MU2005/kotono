import { describe, expect, it } from "vitest";
import { contrasts } from "../../../content";
import { DEMO_EXERCISE_IDS, MATERIAL, REVIEW_DAYS } from "@/components/landing/material";
import { siteUrl } from "@/lib/site-url";
import { hasText } from "@/modules/i18n/content";
import { splitScripts, splitUnitTitle } from "@/modules/i18n/scripts";
import { createMemory, reviewMemory } from "@/modules/learning/memory";
import type { Grade } from "@/modules/learning/grading";
import { gradeDemo } from "@/server/actions/demo";
import { catalog } from "@/server/content/catalog";
import { demoView } from "@/server/content/demo";

describe("correção da demonstração", () => {
  it("recusa exercícios fora da lista, mesmo existindo no conteúdo", async () => {
    expect(catalog.exercise("ja.l1.u1.1.e1")).not.toBeNull();
    for (const exerciseId of ["ja.l1.u1.1.e1", "ja.l1.u1.a.e10", "nao-existe", "", 3, null]) {
      expect(await gradeDemo({ exerciseId, optionId: "a", locale: "pt" })).toEqual({ ok: false });
    }
  });

  it("recusa opção de outro exercício, idioma desconhecido e dados malformados", async () => {
    const exerciseId = DEMO_EXERCISE_IDS[0];
    expect(await gradeDemo({ exerciseId, optionId: "zzz", locale: "pt" })).toEqual({ ok: false });
    expect(await gradeDemo({ exerciseId, optionId: "a", locale: "fr" })).toEqual({ ok: false });
    expect(await gradeDemo(undefined)).toEqual({ ok: false });
    expect(await gradeDemo({ exerciseId, optionId: { a: 1 }, locale: "pt" })).toEqual({ ok: false });
  });

  it.each(DEMO_EXERCISE_IDS)("%s: uma opção certa, as outras explicadas, nos dois idiomas", async (id) => {
    for (const locale of ["pt", "en"] as const) {
      const { options } = demoView(id, locale === "pt" ? "pt-BR" : "en");
      const results = await Promise.all(options.map((o) => gradeDemo({ exerciseId: id, optionId: o.id, locale })));
      const data = results.map((r) => (r.ok ? r.data : null));
      expect(data.filter((d) => d?.correct)).toHaveLength(1);
      for (const d of data) {
        expect(d?.explanation).toBeTruthy();
        if (!d?.correct) expect(d?.correctAnswer).toBeTruthy();
      }
    }
  });

  it("o que vai ao navegador não traz gabarito nem explicação", () => {
    for (const id of DEMO_EXERCISE_IDS) {
      const source = catalog.exercise(id)!.exercise;
      const sent = JSON.stringify(demoView(id, "pt-BR"));
      expect(Object.keys(demoView(id, "pt-BR")).sort()).toEqual(["gap", "id", "lang", "meaning", "options", "prompt"]);
      expect(sent).not.toContain((source.answerKey as { explanation: { "pt-BR": string } }).explanation["pt-BR"]);
    }
  });
});

describe("material da página inicial", () => {
  it.each(["ja", "ko"] as const)("%s: tudo o que é mostrado existe, com inglês", (lang) => {
    const m = MATERIAL[lang];
    const { lesson } = catalog.lesson(m.lesson.id)!;
    expect(lesson.exercises.some((e) => e.id === m.lesson.exercise)).toBe(true);
    expect(lesson.blocks.some((b) => b.kind === "dialogue")).toBe(true);
    expect(lesson.blocks.some((b) => b.kind === "grammar")).toBe(true);

    const contrast = contrasts[m.mistake.tag];
    for (const pair of m.mistake.pairs) {
      for (const locale of ["pt-BR", "en"] as const) {
        expect(contrast[locale]).toContain(pair.text);
        expect(contrast[locale]).toContain(pair.meaning[locale]);
      }
    }

    expect(hasText(catalog.item(m.reviewItem)!.meaning, "en")).toBe(true);
    expect(hasText(catalog.item(m.tracks.item)!.meaning, "en")).toBe(true);
    for (const id of [m.tracks.exercise, `${m.tracks.exercise}.travel`, `${m.tracks.exercise}.study`]) {
      const ex = catalog.exercise(id)!.exercise;
      expect(ex.targets.some((t) => t.itemId === m.tracks.item)).toBe(true);
      expect(hasText(ex.prompt, "en")).toBe(true);
    }
  });

  it("os intervalos mostrados são os do agendador real", async () => {
    const intervals = async (grades: Grade[]) => {
      let now = new Date("2026-01-01T12:00:00Z");
      let card = await createMemory(now);
      const days: number[] = [];
      for (const grade of grades) {
        card = (await reviewMemory(card, grade, now)).card;
        days.push((new Date(card.dueAt).getTime() - now.getTime()) / 86_400_000);
        now = new Date(card.dueAt);
      }
      return days;
    };
    expect((await intervals(["good", "good", "good", "good"])).map(Math.round)).toEqual(REVIEW_DAYS.remembered);
    const missed = await intervals(["good", "good", "again", "good", "good", "good"]);
    expect(missed.slice(0, 2).map(Math.round)).toEqual(REVIEW_DAYS.beforeMiss);
    expect(Math.round(missed[2] * 24)).toBe(REVIEW_DAYS.afterMissHours);
    expect(missed.slice(3).map(Math.round)).toEqual(REVIEW_DAYS.afterMiss);
  });
});

describe("textos com mais de uma escrita", () => {
  it("marca só os trechos em japonês e coreano", () => {
    expect(splitScripts("は marca; 학교에 있어요 = está")).toEqual([
      { text: "は", lang: "ja" },
      { text: " marca; " },
      { text: "학교에 있어요", lang: "ko" },
      { text: " = está" },
    ]);
    expect(splitScripts("só português")).toEqual([{ text: "só português" }]);
  });

  it("separa a expressão do título da unidade", () => {
    expect(splitUnitTitle("O que é isto? Onde fica? (이거 뭐예요?)")).toEqual({ title: "O que é isto? Onde fica?", native: "이거 뭐예요?" });
    expect(splitUnitTitle("Unidade (extra)")).toEqual({ title: "Unidade (extra)", native: null });
    for (const course of catalog.courses()) {
      for (const unit of course.units) expect(splitUnitTitle(unit.title["pt-BR"]).native, unit.id).toBeTruthy();
    }
  });
});

describe("endereço do site", () => {
  it("usa a variável do ambiente e cai no local quando falta ou é inválida", () => {
    expect(siteUrl("https://exemplo.test").origin).toBe("https://exemplo.test");
    for (const bad of ["", "exemplo", "javascript:alert(1)"]) expect(siteUrl(bad).origin).toBe("http://localhost:3000");
  });
});
