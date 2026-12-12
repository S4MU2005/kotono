import type { Course, LearningItem } from "@/modules/content/schema";

/** Aulas da unidade 1 que são essencialmente sobre o sistema de escrita (puláveis com o nivelamento). */
export const SCRIPT_LESSONS: Record<"ja" | "ko", string[]> = {
  ja: ["ja.l1.u1.1", "ja.l1.u1.2", "ja.l1.u1.3"],
  ko: ["ko.l1.u1.1", "ko.l1.u1.2", "ko.l1.u1.3", "ko.l1.u1.4"],
};

export const PLACEMENT_PASS = 0.8;

export type PlacementQuestion = { itemId: string; char: string; options: string[] };

function seededRandom(seed: string) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    return h / 2 ** 32;
  };
}

/** Caracteres apresentados nas aulas de escrita. */
export function scriptItems(course: Course): LearningItem[] {
  const ids = new Set(
    course.units
      .flatMap((u) => u.lessons)
      .filter((l) => SCRIPT_LESSONS[course.language].includes(l.id))
      .flatMap((l) => l.blocks.flatMap((b) => (b.kind === "character_intro" ? b.itemIds : []))),
  );
  return course.items.filter((i) => ids.has(i.id) && i.romanization && !i.romanization.includes("("));
}

/** Perguntas de reconhecimento: caractere → romanização, com 3 distratores. */
export function placementQuestions(course: Course, seed: string, count = 10): PlacementQuestion[] {
  const pool = scriptItems(course);
  const rnd = seededRandom(seed);
  const shuffled = [...pool].sort(() => rnd() - 0.5);
  return shuffled.slice(0, count).map((item) => {
    const distractors = pool
      .filter((o) => o.romanization !== item.romanization)
      .sort(() => rnd() - 0.5)
      .slice(0, 3)
      .map((o) => o.romanization!);
    const options = [item.romanization!, ...distractors].sort(() => rnd() - 0.5);
    return { itemId: item.id, char: item.text, options };
  });
}

/** Nota do nivelamento (0..1), corrigida a partir do conteúdo. Ids desconhecidos não contam. */
export function gradePlacement(course: Course, answers: Record<string, string>): { score: number; passed: boolean; total: number } {
  const items = new Map(course.items.map((i) => [i.id, i]));
  const entries = Object.entries(answers).filter(([id]) => items.has(id));
  if (entries.length === 0) return { score: 0, passed: false, total: 0 };
  const right = entries.filter(([id, answer]) => items.get(id)!.romanization === answer).length;
  const score = right / entries.length;
  return { score, passed: entries.length >= 8 && score >= PLACEMENT_PASS, total: entries.length };
}
