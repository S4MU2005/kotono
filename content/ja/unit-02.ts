/**
 * Japonês — Nível 1, Unidade 2: "Um café, por favor" (カフェで).
 * Ver docs/JAPANESE_CURRICULUM.md. STATUS: não revisado por falante nativo (reviewedBy: null).
 */
import type { Unit } from "../../src/modules/content/schema";
import { loc } from "../authoring";
import { unit2FirstLessons } from "./unit-02a";
import { unit2LastLessons } from "./unit-02b";

export const japaneseUnit2: Unit = {
  id: "ja.l1.u2",
  position: 2,
  title: loc(["Um café, por favor (カフェで)", "A coffee, please (カフェで)"]),
  canDo: loc(["Ler katakana, pedir comida e bebida e entender o preço.", "Read katakana, order food and drinks and understand the price."]),
  theme: "cafe",
  lessons: [...unit2FirstLessons, ...unit2LastLessons],
};
