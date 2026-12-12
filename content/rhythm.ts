import type { Course, Lesson, LessonBlock } from "../src/modules/content/schema";

/**
 * Ritmo "aprender fazendo": reorganiza os blocos de uma aula para alternar
 * apresentação curta (2–5 itens) e prática imediata. Os textos continuam onde estão;
 * só a ordem muda. O content:build valida o resultado (todo exercício usado, ids existentes).
 *
 * Passos:
 * - { use: n }            → bloco original de índice n (cultura, diálogo, gramática, shadowing, resumo)
 * - { chars: [...ids] }   → apresentação de caracteres
 * - { words: [...ids] }   → apresentação de palavras/expressões
 * - { ex: [1, 3] }        → exercícios e1 e e3 desta aula
 */
export type RhythmStep = { use: number } | { chars: string[] } | { words: string[] } | { ex: number[] };

export function applyRhythm(lesson: Lesson, steps: RhythmStep[]): Lesson {
  const blocks: LessonBlock[] = steps.map((step) => {
    if ("use" in step) {
      const block = lesson.blocks[step.use];
      if (!block) throw new Error(`${lesson.id}: bloco ${step.use} não existe`);
      return block;
    }
    if ("chars" in step) return { kind: "character_intro", itemIds: step.chars };
    if ("words" in step) return { kind: "vocab_intro", itemIds: step.words };
    return { kind: "exercises", exerciseIds: step.ex.map((n) => `${lesson.id}.e${n}`) };
  });
  return { ...lesson, blocks };
}

/** Aplica os ritmos por id de aula; aulas sem ritmo ficam como estão. */
export function withRhythm(course: Course, rhythms: Record<string, RhythmStep[]>): Course {
  return {
    ...course,
    units: course.units.map((unit) => ({
      ...unit,
      lessons: unit.lessons.map((lesson) => (rhythms[lesson.id] ? applyRhythm(lesson, rhythms[lesson.id]) : lesson)),
    })),
  };
}
