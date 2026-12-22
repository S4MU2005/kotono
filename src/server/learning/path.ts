import "server-only";
import type { Course, Lesson, Unit } from "@/modules/content/schema";
import { pickText } from "@/modules/i18n/content";
import type { InstructionLocale } from "@/modules/i18n/locales";
import { lessonPreview, type LessonPreview } from "@/modules/learning/lesson-preview";
import { catalog } from "@/server/content/catalog";
import { isStamped, isUnlocked, lessonGlyph, type LessonProgress } from "./queries";

type Progress = Map<string, LessonProgress>;

/** Minutos estimados de uma aula (cerca de 40 s por passo). */
export function lessonMinutes(lesson: Lesson): number {
  const steps = lesson.blocks.reduce((n, b) => n + (b.kind === "exercises" ? b.exerciseIds.length : 1), 0);
  return Math.max(3, Math.round((steps * 40) / 60));
}

const isFinished = (lesson: Lesson, progress: Progress) => {
  const s = progress.get(lesson.id)?.status;
  return s === "completed" || s === "mastered";
};

/** A aula da vez: a primeira aberta e ainda não concluída. A mesma em Hoje e na Trilha. */
export function currentLesson(course: Course, progress: Progress): { lesson: Lesson; unit: Unit } | null {
  for (const unit of course.units) for (const lesson of unit.lessons) if (!isFinished(lesson, progress) && isUnlocked(lesson, progress)) return { lesson, unit };
  return null;
}

/** Primeira Missão concluída sem o carimbo. */
export function pendingMission(course: Course, progress: Progress): Lesson | null {
  return course.units.flatMap((u) => u.lessons).find((l) => l.isAssessment && isFinished(l, progress) && !isStamped(l, progress)) ?? null;
}

export type PathState = "done" | "mastered" | "mission_pending" | "current" | "open" | "locked";

export type PathLesson = {
  id: string;
  /** "1.3"; vazio na Missão. */
  number: string;
  title: string;
  canDo: string;
  glyph: string;
  isMission: boolean;
  state: PathState;
  started: boolean;
  minutes: number;
  /** Só na aula da vez. */
  preview: LessonPreview | null;
};

export type PathUnit = { id: string; position: number; title: string; canDo: string; lessons: PathLesson[]; stamped: number };
export type PathData = { language: "ja" | "ko"; levelTitle: string; levelCanDo: string; units: PathUnit[]; openedAny: boolean };

export function buildPath(course: Course, progress: Progress, mastered: ReadonlySet<string>, locale: InstructionLocale): PathData {
  const current = currentLesson(course, progress)?.lesson.id;
  const state = (l: Lesson): PathState => {
    if (l.id === current) return "current";
    if (isStamped(l, progress)) return mastered.has(l.id) || progress.get(l.id)?.status === "mastered" ? "mastered" : "done";
    if (l.isAssessment && isFinished(l, progress)) return "mission_pending";
    return progress.has(l.id) || isUnlocked(l, progress) ? "open" : "locked";
  };
  return {
    language: course.language,
    levelTitle: pickText(course.level.title, locale),
    levelCanDo: pickText(course.level.canDo, locale),
    openedAny: course.units.some((u) => u.lessons.some((l) => progress.has(l.id))),
    units: course.units.map((unit) => ({
      id: unit.id,
      position: unit.position,
      title: pickText(unit.title, locale),
      canDo: pickText(unit.canDo, locale),
      stamped: unit.lessons.filter((l) => isStamped(l, progress)).length,
      lessons: unit.lessons.map((l) => ({
        id: l.id,
        number: l.isAssessment ? "" : `${unit.position}.${l.position}`,
        title: pickText(l.title, locale),
        canDo: pickText(l.canDo, locale),
        glyph: lessonGlyph(l, course.language),
        isMission: Boolean(l.isAssessment),
        state: state(l),
        started: progress.get(l.id)?.status === "in_progress",
        minutes: lessonMinutes(l),
        preview: l.id === current ? lessonPreview(l, catalog.item) : null,
      })),
    })),
  };
}
