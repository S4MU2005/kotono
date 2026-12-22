import type { Facet, LearningItem, Lesson, LocalizedText } from "@/modules/content/schema";

export type LessonPreview = {
  /** Caracteres apresentados na aula. */
  characters: string[];
  words: { text: string; meaning: LocalizedText }[];
  /** Uma fala da aula, quando ela não apresenta nada novo (consolidação). */
  line: { text: string; translation: LocalizedText } | null;
  /** O que conseguir na Missão. */
  goals: LocalizedText[];
};

/** O que a aula ensina de fato, para mostrar antes de abrir. */
export function lessonPreview(lesson: Lesson, item: (id: string) => LearningItem | null): LessonPreview {
  const intro = (kind: "character_intro" | "vocab_intro") =>
    lesson.blocks.flatMap((b) => (b.kind === kind ? b.itemIds : [])).flatMap((id) => item(id) ?? []);
  const characters = [...new Set(intro("character_intro").map((i) => i.text))];
  const words = intro("vocab_intro").map((i) => ({ text: i.text, meaning: i.meaning }));
  const goals = lesson.blocks.flatMap((b) => (b.kind === "mission_brief" ? b.goals : []));
  const spoken = characters.length + words.length + goals.length === 0 ? lesson.blocks.flatMap((b) => (b.kind === "dialogue" ? b.lines : []))[0] : undefined;
  return { characters, words, line: spoken ? { text: spoken.text, translation: spoken.translation } : null, goals };
}

/** Habilidades em que o texto do item é a pergunta. Nas outras ele é a resposta. */
const SHOWN_AS_QUESTION: readonly Facet[] = ["reading", "meaning_recognition"];

/**
 * Textos vencidos que dá para mostrar antes da revisão sem entregar nenhuma resposta, sem repetir:
 * dois itens podem ter o mesmo texto (に, a letra e o número dois), e basta um deles pedir o texto para esconder os dois.
 */
export function safeDueTexts(due: { itemId: string; facet: Facet }[], textOf: (id: string) => string | null): string[] {
  const rows = due.flatMap((d) => {
    const text = textOf(d.itemId);
    return text ? [{ text, facet: d.facet }] : [];
  });
  const spoiled = new Set(rows.filter((r) => !SHOWN_AS_QUESTION.includes(r.facet)).map((r) => r.text));
  return [...new Set(rows.map((r) => r.text))].filter((text) => !spoiled.has(text));
}
