import { describe, expect, it } from "vitest";
import { courses } from "../../../content";
import { coverage, localizedTexts } from "@/modules/content/coverage";
import { hasSituation } from "@/modules/content/tracks";

describe("critérios de todas as unidades", () => {
  for (const course of courses) {
    for (const unit of course.units) {
      const lessons = unit.lessons;
      it(`${unit.id}: explicações 100% em português e inglês`, () => {
        const used = new Set(lessons.flatMap((l) => l.blocks.flatMap((b) => ("itemIds" in b ? b.itemIds : []))));
        expect(coverage({ unit, items: course.items.filter((i) => used.has(i.id)) }, "en").ratio).toBe(1);
      });

      it(`${unit.id}: pelo menos 40% dos exercícios de aula com situação têm variante de viagem e de estudos`, () => {
        const all = lessons.filter((l) => !l.isAssessment).flatMap((l) => l.exercises.filter((e) => !e.drillFor));
        const situated = all.filter((e) => !e.variantOf && hasSituation(e));
        const varied = situated.filter((e) => ["travel", "study"].every((t) => all.some((v) => v.variantOf === e.id && v.track === t)));
        expect(varied.length / situated.length).toBeGreaterThanOrEqual(0.4);
      });

      it(`${unit.id}: tem exercício de registro`, () => {
        expect(lessons.flatMap((l) => l.exercises).some((e) => e.type === "register_choice")).toBe(true);
      });

      // A unidade 1 já estava publicada com apresentações maiores quando o limite foi criado.
      if (unit.position >= 2) it(`${unit.id}: no máximo 5 caracteres e 8 palavras por apresentação`, () => {
        for (const l of lessons) for (const b of l.blocks) {
          if (b.kind === "character_intro") expect(b.itemIds.length, l.id).toBeLessThanOrEqual(5);
          if (b.kind === "vocab_intro") expect(b.itemIds.length, l.id).toBeLessThanOrEqual(8);
        }
      });
    }

    it(`${course.language}: nada do curso fica só em português`, () => {
      expect(localizedTexts(course).filter((t) => !t.en).map((t) => t["pt-BR"])).toEqual([]);
    });

    it(`${course.language}: nenhum exercício treina um item antes de ele ser apresentado`, () => {
      const seen = new Set<string>();
      const early: string[] = [];
      for (const lesson of course.units.flatMap((u) => u.lessons)) {
        for (const b of lesson.blocks) {
          if (b.kind === "character_intro" || b.kind === "vocab_intro") b.itemIds.forEach((id) => seen.add(id));
          if (b.kind !== "exercises") continue;
          for (const id of b.exerciseIds) for (const t of lesson.exercises.find((e) => e.id === id)!.targets) {
            // Pontos gramaticais são apresentados no bloco de gramática, que não lista itens.
            if (!t.itemId.includes(".g.") && !seen.has(t.itemId)) early.push(`${id} → ${t.itemId}`);
          }
        }
      }
      expect(early).toEqual([]);
    });
  }
});
