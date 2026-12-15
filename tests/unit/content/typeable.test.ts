import { describe, expect, it } from "vitest";
import { toKana, toRomaji } from "wanakana";
import { courses } from "../../../content";
import { evaluateExercise } from "@/modules/exercises/evaluate";

const TYPED = new Set(["dictation", "contextual_translation", "sentence_production", "conjugation", "fill_blank"]);

/** Romaji como o aluno digita, convertido como o campo converte (wanakana com IMEMode). */
function typeIt(text: string, katakana: boolean) {
  const romaji = text.replace(/[。？！、\s]/g, "").split("ー").map((part) => toRomaji(part)).join("-");
  return toKana(romaji, { IMEMode: katakana ? "toKatakana" : true });
}

describe("respostas digitáveis em romaji", () => {
  const exercises = courses.filter((c) => c.language === "ja").flatMap((c) => c.units.flatMap((u) => u.lessons.flatMap((l) => l.exercises)));
  for (const ex of exercises) {
    if (!TYPED.has(ex.type) || !("model" in ex.answerKey)) continue;
    if (ex.type === "fill_blank" && ex.payload.options) continue;
    const key = ex.answerKey;
    it(`${ex.id}: ${key.model}`, () => {
      expect(evaluateExercise(ex, { text: typeIt(key.model, key.script === "katakana") }).correct).toBe(true);
    });
  }
});
