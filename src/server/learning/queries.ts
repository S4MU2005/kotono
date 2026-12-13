import "server-only";
import { catalog } from "@/server/content/catalog";
import { createSupabaseServerClient } from "@/server/db/supabase-server";
import { publicExercise, type PublicExercise } from "@/modules/exercises/public";
import type { LearningItem, Lesson } from "@/modules/content/schema";
import { dayStreak, startOfLocalDayAfter } from "@/modules/learning/streak";
import { pickText } from "@/modules/i18n/content";
import { coverage } from "@/modules/content/coverage";
import { resolveExerciseId } from "@/modules/content/tracks";
import type { Track } from "@/modules/content/schema";
import type { InstructionLocale } from "@/modules/i18n/locales";
import type { SupabaseClient } from "@supabase/supabase-js";

export const DEFAULT_TIMEZONE = "America/Sao_Paulo";

export async function getTimezone(db: SupabaseClient): Promise<string> {
  const { data } = await db.from("profiles").select("timezone").maybeSingle();
  return (data?.timezone as string | undefined) ?? DEFAULT_TIMEZONE;
}

/** Sequência de dias (no fuso do aluno) e revisões que vencem até o fim de amanhã. */
export async function getStudyStats(db: SupabaseClient, now = new Date()) {
  const timeZone = await getTimezone(db);
  const since = new Date(now.getTime() - 400 * 86_400_000).toISOString();
  const { data: attempts } = await db.from("attempts").select("created_at").gte("created_at", since).order("created_at", { ascending: false }).limit(5000);
  const streak = dayStreak((attempts ?? []).map((a) => new Date(a.created_at as string)), timeZone, now);
  const until = startOfLocalDayAfter(now, timeZone, 2).toISOString();
  const { count } = await db.from("memory_states").select("item_id", { count: "exact", head: true }).lt("due_at", until);
  return { dayStreak: streak, dueByTomorrow: count ?? 0, timeZone };
}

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

export type PassportStamp = { lessonId: string; glyph: string; title: string };

export type LessonView = {
  id: string;
  language: "ja" | "ko";
  /** Carimbos das aulas da unidade (o passaporte). */
  passport: PassportStamp[];
  nextLessonId: string | null;
  /** Itens apresentados na aula, para a tela de fim. */
  learnedItemIds: string[];
  /** Algum texto da aula ainda não existe no idioma das explicações (mostra o aviso). */
  usesFallback: boolean;
  title: string;
  canDo: string;
  unitTitle: string;
  isAssessment: boolean;
  blocks: Lesson["blocks"];
  exercises: Record<string, PublicExercise>;
  items: Record<string, LearningItem>;
};

/** Tudo o que o navegador precisa para rodar a aula, sem nenhum gabarito. */
export function getLessonView(lessonId: string, locale: InstructionLocale = "pt-BR", track: Track = "culture"): LessonView | null {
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
  const learnedItemIds = lesson.blocks.flatMap((b) => (b.kind === "character_intro" || b.kind === "vocab_intro" ? b.itemIds : []));
  const lessons = unit.lessons;
  const index = lessons.findIndex((l) => l.id === lesson.id);
  return {
    id: lesson.id,
    language: course.language,
    passport: lessons.map((l) => ({ lessonId: l.id, glyph: lessonGlyph(l, course.language), title: pickText(l.title, locale) })),
    nextLessonId: lessons[index + 1]?.id ?? null,
    learnedItemIds,
    usesFallback: locale !== "pt-BR" && coverage({ lesson, items: Object.values(items) }, locale).ratio < 1,
    title: pickText(lesson.title, locale),
    canDo: pickText(lesson.canDo, locale),
    unitTitle: pickText(unit.title, locale),
    isAssessment: lesson.isAssessment ?? false,
    blocks: lesson.blocks,
    // Chave = id usado nos blocos; valor = a variante da trilha do aluno, se houver (com o próprio id, para gravar a tentativa certa).
    exercises: Object.fromEntries(
      lesson.exercises
        .filter((ex) => !ex.variantOf)
        .map((ex) => {
          const shown = resolveExerciseId(lesson, ex.id, track);
          return [ex.id, publicExercise(lesson.exercises.find((e) => e.id === shown)!)];
        }),
    ),
    items,
  };
}

/** Símbolo do carimbo de uma aula no passaporte: o primeiro caractere apresentado nela. */
export function lessonGlyph(lesson: Lesson, language: "ja" | "ko"): string {
  if (lesson.isAssessment) return language === "ja" ? "試" : "시";
  for (const block of lesson.blocks) {
    if (block.kind === "character_intro" || block.kind === "vocab_intro") {
      const item = catalog.item(block.itemIds[0]);
      if (item) return Array.from(item.text.replace(/^〜/, ""))[0];
    }
  }
  return language === "ja" ? "話" : "말";
}
