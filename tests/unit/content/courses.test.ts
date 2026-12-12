import { describe, expect, it } from "vitest";
import { courses } from "../../../content";
import { checkCourse } from "@/modules/content/check";

describe("conteúdo publicado", () => {
  for (const course of courses) {
    it(`${course.language} v${course.version} passa no schema, na integridade e no autocheck do gabarito`, () => {
      expect(checkCourse(course)).toEqual([]);
    });

    it(`${course.language}: todo item novo está marcado como não revisado até a revisão nativa`, () => {
      expect(course.items.every((i) => i.reviewedBy === null)).toBe(true);
    });

    it(`${course.language}: toda aula tem objetivo can-do e ao menos um bloco de exercícios`, () => {
      for (const lesson of course.units.flatMap((u) => u.lessons)) {
        expect(lesson.canDo["pt-BR"].length).toBeGreaterThan(5);
        expect(lesson.blocks.some((b) => b.kind === "exercises")).toBe(true);
      }
    });
  }
});
