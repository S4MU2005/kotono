import { describe, expect, it } from "vitest";
import { japaneseUnit1 } from "../../../content/ja/unit-01";
import { koreanUnit1 } from "../../../content/ko/unit-01";
import { courses } from "../../../content";
import { english } from "../../../content/en/unit-01";
import { withEnglish } from "../../../content/translate";
import type { Course, LessonBlock } from "@/modules/content/schema";

const textKinds = new Set(["grammar", "dialogue", "culture", "shadowing", "summary"]);
const textBlocks = (blocks: LessonBlock[]) => blocks.filter((b) => textKinds.has(b.kind)).map((b) => JSON.stringify(b)).sort();
const introduced = (blocks: LessonBlock[]) =>
  blocks.flatMap((b) => (b.kind === "character_intro" || b.kind === "vocab_intro" ? b.itemIds : [])).sort();

function pairs(raw: Course, final: Course) {
  return raw.units.flatMap((u, ui) => u.lessons.map((l, li) => [l, final.units[ui].lessons[li]] as const));
}

describe("ritmo aprender fazendo", () => {
  for (const [raw, final] of [[japaneseUnit1, courses[0]], [koreanUnit1, courses[1]]] as const) {
    for (const [before, after] of pairs(withEnglish(raw, english), final)) {
      it(`${after.id}: mantém todos os blocos de texto e itens apresentados`, () => {
        expect(textBlocks(after.blocks)).toEqual(textBlocks(before.blocks));
        expect(introduced(after.blocks)).toEqual(introduced(before.blocks));
      });
      it(`${after.id}: nenhuma apresentação com mais de 8 itens e prática antes do 3º bloco de apresentação`, () => {
        let introsSinceExercise = 0;
        for (const b of after.blocks) {
          if (b.kind === "character_intro" || b.kind === "vocab_intro") {
            expect(b.itemIds.length).toBeLessThanOrEqual(8);
            introsSinceExercise += 1;
            expect(introsSinceExercise).toBeLessThanOrEqual(2);
          }
          if (b.kind === "exercises") introsSinceExercise = 0;
        }
      });
    }
  }
});
