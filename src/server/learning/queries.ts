import "server-only";
import { catalog } from "@/server/content/catalog";
import { createSupabaseServerClient } from "@/server/db/supabase-server";
import { publicExercise, type PublicExercise } from "@/modules/exercises/public";
import type { LearningItem, Lesson } from "@/modules/content/schema";

export type LessonStatus = "not_started" | "in_progress" | "completed" | "mastered";

export async function getProgress(): Promise<Map<string, { status: LessonStatus; currentBlock: number }>> {
  const db = await createSupabaseServerClient();
  const map = new Map<string, { status: LessonStatus; currentBlock: number }>();
  if (!db) return map;
  const { data } = await db.from("lesson_progress").select("lesson_id, status, current_block");
  for (const row of data ?? []) map.set(row.lesson_id, { status: row.status as LessonStatus, currentBlock: row.current_block });
  return map;
}

export function isUnlocked(lesson: Lesson, progress: Map<string, { status: LessonStatus }>) {
  return lesson.prerequisites.every((id) => {
    const s = progress.get(id)?.status;
    return s === "completed" || s === "mastered";
  });
}

export type LessonView = {
  id: string;
  language: "ja" | "ko";
  title: string;
  canDo: string;
  unitTitle: string;
  isAssessment: boolean;
  blocks: Lesson["blocks"];
  exercises: Record<string, PublicExercise>;
  items: Record<string, LearningItem>;
};

/** Tudo o que o navegador precisa para rodar a aula, sem nenhum gabarito. */
export function getLessonView(lessonId: string): LessonView | null {
  const entry = catalog.lesson(lessonId);
  if (!entry) return null;
  const { lesson, unit, course } = entry;
  const itemIds = new Set<string>();
  for (const block of lesson.blocks) {
    if ("itemIds" in block) block.itemIds.forEach((id) => itemIds.add(id));
  }
  const items: Record<string, LearningItem> = {};
  for (const id of itemIds) {
    const item = catalog.item(id);
    if (item) items[id] = item;
  }
  return {
    id: lesson.id,
    language: course.language,
    title: lesson.title["pt-BR"],
    canDo: lesson.canDo["pt-BR"],
    unitTitle: unit.title["pt-BR"],
    isAssessment: lesson.isAssessment ?? false,
    blocks: lesson.blocks,
    exercises: Object.fromEntries(lesson.exercises.map((ex) => [ex.id, publicExercise(ex)])),
    items,
  };
}
