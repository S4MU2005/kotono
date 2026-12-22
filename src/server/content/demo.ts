import "server-only";
import { catalog } from "@/server/content/catalog";
import type { DemoExerciseId } from "@/components/landing/material";
import type { Language } from "@/modules/content/schema";
import { evaluateExercise } from "@/modules/exercises/evaluate";
import { publicExercise } from "@/modules/exercises/public";
import { pickText } from "@/modules/i18n/content";
import type { InstructionLocale } from "@/modules/i18n/locales";

/** O que o navegador recebe antes de responder: sem gabarito e sem explicação. */
export type DemoView = {
  id: DemoExerciseId;
  lang: Language;
  prompt: string;
  /** Frase no idioma das explicações: o que o aluno quer dizer. */
  meaning: string | null;
  /** Só em exercícios de completar. */
  gap: { before: string; after: string } | null;
  options: { id: string; text: string }[];
};

export type DemoResult = { correct: boolean; explanation: string; correctAnswer: string | null };

export function demoView(id: DemoExerciseId, locale: InstructionLocale): DemoView {
  const source = catalog.exercise(id)?.exercise;
  if (!source) throw new Error(`Exercício de demonstração inexistente: ${id}`);
  const ex = publicExercise(source, { locale });
  const base = { id, lang: ex.lang, prompt: pickText(ex.prompt, locale) };
  if (ex.type === "multiple_choice") {
    return { ...base, meaning: ex.payload.question, gap: null, options: ex.payload.options };
  }
  if (ex.type === "fill_blank" && ex.payload.options) {
    const { before, after, translation, options } = ex.payload;
    const meaning = translation as unknown as Parameters<typeof pickText>[0] | undefined;
    return { ...base, meaning: meaning ? pickText(meaning, locale) : null, gap: { before, after }, options: options.map((text) => ({ id: text, text })) };
  }
  throw new Error(`Tipo sem demonstração: ${ex.type}`);
}

/** Corrige com o mesmo avaliador das aulas. `null` se a opção não é deste exercício. */
export function gradeDemoAnswer(id: DemoExerciseId, optionId: string, locale: InstructionLocale): DemoResult | null {
  const source = catalog.exercise(id)?.exercise;
  if (!source || !demoView(id, locale).options.some((o) => o.id === optionId)) return null;
  const answer = source.type === "fill_blank" ? { text: optionId } : { optionId };
  const { correct, explanation, correctAnswer } = evaluateExercise(source, answer, locale);
  return { correct, explanation, correctAnswer: correctAnswer ?? null };
}
