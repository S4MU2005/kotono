import "server-only";
import { catalog } from "@/server/content/catalog";
import { readAll } from "@/server/db/read-all";
import { createSupabaseServerClient } from "@/server/db/supabase-server";
import { publicExercise, type PublicExercise } from "@/modules/exercises/public";
import type { LearningItem, Lesson } from "@/modules/content/schema";
import { dayStreak, startOfLocalDayAfter } from "@/modules/learning/streak";
import { pickText } from "@/modules/i18n/content";
import { coverage } from "@/modules/content/coverage";
import type { MissionState } from "@/modules/learning/mission";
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
  const attempts = await readAll(db, "attempts", "created_at", ["created_at", "id"], { gte: ["created_at", since] });
  const streak = dayStreak(attempts.map((a) => new Date(a.created_at as string)), timeZone, now);
  const until = startOfLocalDayAfter(now, timeZone, 2).toISOString();
  const { count } = await db.from("memory_states").select("item_id", { count: "exact", head: true }).lt("due_at", until);
  return { dayStreak: streak, dueByTomorrow: count ?? 0, timeZone };
}

export type LessonStatus = "not_started" | "in_progress" | "completed" | "mastered";

export type LessonProgress = { status: LessonStatus; currentBlock: number; mission: MissionState | null };

export async function getProgress(): Promise<Map<string, LessonProgress>> {
  const db = await createSupabaseServerClient();
  const map = new Map<string, LessonProgress>();
  if (!db) return map;
  const { data } = await db.from("lesson_progress").select("lesson_id, status, current_block, mission");
  for (const row of data ?? []) {
    map.set(row.lesson_id, { status: row.status as LessonStatus, currentBlock: row.current_block, mission: (row.mission as MissionState | null) ?? null });
  }
  return map;
}

/** Ganha o carimbo: aula concluída, ou Missão aprovada (concluir sem passar deixa pendente). */
export function isStamped(lesson: Lesson, progress: Map<string, Pick<LessonProgress, "status" | "mission">>): boolean {
  const p = progress.get(lesson.id);
  if (!p) return false;
  if (lesson.isAssessment) return Boolean(p.mission?.passedAt);
  return p.status === "completed" || p.status === "mastered";
}

export function isUnlocked(lesson: Lesson, progress: Map<string, { status: LessonStatus }>) {
  return lesson.prerequisites.every((id) => {
    const s = progress.get(id)?.status;
    return s === "completed" || s === "mastered";
  });
}

export type PassportStamp = { lessonId: string; glyph: string; title: string; isMission: boolean };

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
  // A última aula da unidade leva à Missão, e a Missão leva à primeira aula da unidade seguinte.
  const path = course.units.flatMap((u) => u.lessons);
  const index = path.findIndex((l) => l.id === lesson.id);
  return {
    id: lesson.id,
    language: course.language,
    passport: lessons.map((l) => passportStamp(l, course.language, locale)),
    nextLessonId: path[index + 1]?.id ?? null,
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
        .filter((ex) => !ex.variantOf && !ex.drillFor)
        .map((ex) => {
          const shown = resolveExerciseId(lesson, ex.id, track);
          return [ex.id, publicExercise(lesson.exercises.find((e) => e.id === shown)!, { locale })];
        }),
    ),
    items,
  };
}

export function passportStamp(lesson: Lesson, language: "ja" | "ko", locale: InstructionLocale): PassportStamp {
  return { lessonId: lesson.id, glyph: lessonGlyph(lesson, language), title: pickText(lesson.title, locale), isMission: Boolean(lesson.isAssessment) };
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
