import type { Course, LearningItem, Unit } from "../src/modules/content/schema";
import { japaneseUnit1 } from "./ja/unit-01";
import { japaneseUnit2 } from "./ja/unit-02";
import { japaneseUnit2Items } from "./ja/unit-02-items";
import { japaneseRhythm } from "./ja/rhythm";
import { koreanUnit1 } from "./ko/unit-01";
import { koreanRhythm } from "./ko/rhythm";
import { withRhythm } from "./rhythm";

const extend = (course: Course, ...units: { unit: Unit; items: LearningItem[] }[]): Course => ({
  ...course,
  items: [...course.items, ...units.flatMap((u) => u.items)],
  units: [...course.units, ...units.map((u) => u.unit)],
});

/** Todos os cursos publicados, já no ritmo "aprender fazendo". Acrescente aqui cada unidade nova. */
export const courses: Course[] = [
  extend(withRhythm(japaneseUnit1, japaneseRhythm), { unit: japaneseUnit2, items: japaneseUnit2Items }),
  withRhythm(koreanUnit1, koreanRhythm),
];
