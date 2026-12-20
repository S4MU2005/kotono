import "server-only";
import { catalog } from "@/server/content/catalog";
import { dueItems, type DashboardData, type Language } from "@/server/learning/dashboard";
import { isStamped, lessonGlyph, passportStamp, type LessonProgress } from "@/server/learning/queries";
import { planDay } from "@/modules/learning/daily-plan";
import { pickText } from "@/modules/i18n/content";
import type { InstructionLocale } from "@/modules/i18n/locales";

/**
 * Aluno de exemplo para as pré-visualizações /design/dashboard e /design/learn (só em desenvolvimento).
 * Concluiu as `done` primeiras aulas do curso e está no meio da seguinte. Nada disso é gravado nem aparece em produção.
 */
export function sampleProgress(language: Language, done: number): Map<string, LessonProgress> {
  const lessons = catalog.course(language)!.units.flatMap((u) => u.lessons);
  const progress = new Map<string, LessonProgress>();
  lessons.slice(0, done).forEach((l) => progress.set(l.id, { status: "completed", currentBlock: 0, mission: l.isAssessment ? { startedAt: "2026-12-01T00:00:00Z", passedAt: "2026-12-01T00:10:00Z" } : null }));
  const current = lessons[done];
  if (current) progress.set(current.id, { status: "in_progress", currentBlock: 2, mission: null });
  return progress;
}

export function sampleDashboard(language: Language, done: number, locale: InstructionLocale): DashboardData {
  const course = catalog.course(language)!;
  const path = course.units.flatMap((u) => u.lessons.map((lesson) => ({ lesson, unit: u })));
  const progress = sampleProgress(language, done);
  const next = path[done];
  const learned = path.slice(0, done).flatMap(({ lesson }) => lesson.blocks.flatMap((b) => (b.kind === "character_intro" || b.kind === "vocab_intro" ? b.itemIds : [])));
  const due = learned.filter((_, i) => i % 3 === 0);
  const unit = next?.unit ?? course.units.at(-1)!;
  const score = (s: number | null, learning = 0) => ({ score: s, known: s === null ? 0 : 12, learning });
  return {
    language,
    dailyMinutes: 15,
    plan: planDay({ dailyMinutes: 15, dueReviews: due.length, nextLesson: next ? { id: next.lesson.id, minutes: 8 } : undefined, weakSpots: [] }),
    dueNow: due.length,
    nextDueAt: null,
    nextLesson: next
      ? {
          id: next.lesson.id,
          title: pickText(next.lesson.title, locale),
          canDo: pickText(next.lesson.canDo, locale),
          unitTitle: pickText(next.unit.title, locale),
          glyph: lessonGlyph(next.lesson, language),
          started: true,
        }
      : null,
    dueItems: dueItems(due),
    dayStreak: 4,
    weekMinutes: 52,
    weekPracticed: true,
    competences: {
      vocabulary: score(0.72, 3),
      grammar: score(0.4, 2),
      reading: score(0.85, 1),
      writing: score(0.55),
      listening: score(0.61, 2),
      conversation: score(null),
      pronunciation: score(null),
    },
    weak: [],
    passport: {
      unitTitle: pickText(unit.title, locale),
      stamps: unit.lessons.map((l) => ({ ...passportStamp(l, language, locale), done: isStamped(l, progress) })),
    },
    otherLanguage: language === "ja" ? "ko" : "ja",
  };
}
