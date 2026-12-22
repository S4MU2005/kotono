import { catalog } from "@/server/content/catalog";
import type { InstructionLocale } from "@/modules/i18n/locales";
import { pickText } from "@/modules/i18n/content";
import { COMPETENCES, type Competence } from "@/modules/learning/competences";
import type { CompetenceScore } from "@/modules/learning/mastery";
import { lessonPreview } from "@/modules/learning/lesson-preview";
import { todayActions } from "@/modules/learning/next-action";
import type { DashboardData } from "@/server/learning/dashboard";
import { currentLesson, lessonMinutes, pendingMission } from "@/server/learning/path";
import { isStamped, passportStamp, type LessonProgress } from "@/server/learning/queries";

/** Alunos de exemplo para a pré-visualização: progresso inventado, conteúdo real. */
export const STATES = ["new", "first", "mid", "reviewed", "busy", "practice", "retry", "done"] as const;
export type SampleState = (typeof STATES)[number];

type Lang = "ja" | "ko";

export function sampleProgress(lang: Lang, state: SampleState): Map<string, LessonProgress> {
  const lessons = catalog.course(lang)!.units.flatMap((u) => u.lessons);
  const count = { new: 0, first: 1, mid: 5, reviewed: 10, busy: 5, practice: 7, retry: lessons.length, done: lessons.length }[state];
  const at = "2026-01-10T12:00:00Z";
  const map = new Map<string, LessonProgress>();
  lessons.slice(0, count).forEach((l, i) => {
    const pending = (state === "reviewed" || state === "retry") && l.isAssessment && i < 9;
    map.set(l.id, { status: "completed", currentBlock: 0, mission: l.isAssessment ? { startedAt: at, ...(pending ? {} : { passedAt: at }) } : null });
  });
  if (state === "mid") map.set(lessons[count].id, { status: "in_progress", currentBlock: 2, mission: null });
  return map;
}

export function sampleMastered(lang: Lang, state: SampleState): Set<string> {
  return new Set(state === "reviewed" || state === "done" ? [`${lang}.l1.u1.1`, `${lang}.l1.u1.2`] : []);
}

export function sampleDashboard(lang: Lang, state: SampleState, locale: InstructionLocale): DashboardData {
  const course = catalog.course(lang)!;
  const progress = sampleProgress(lang, state);
  const next = currentLesson(course, progress);
  const retry = pendingMission(course, progress);
  const lessons = course.units.flatMap((u) => u.lessons);
  const unit = next?.unit ?? course.units.at(-1)!;
  const reviews = { mid: 12, busy: 45 }[state as string] ?? 0;
  const weak = state === "mid" || state === "practice" || state === "reviewed";
  const overloaded = state === "busy";
  const nextRef = next ? { id: next.lesson.id, minutes: lessonMinutes(next.lesson) } : null;
  const plan = {
    reviews: { count: reviews, minutes: Math.ceil(reviews / 3) },
    ...(nextRef && !overloaded ? { lesson: nextRef } : {}),
    ...(weak ? { practice: { tags: [], minutes: 2 } } : {}),
    overloaded,
  };
  const score = (known: number, learning: number, value: number | null): CompetenceScore => ({ score: value, known, learning });
  const empty = Object.fromEntries(COMPETENCES.map((c) => [c, score(0, 0, null)])) as Record<Competence, CompetenceScore>;
  const competences =
    state === "new" ? empty : state === "first" ? { ...empty, reading: score(0, 5, 0) } : { ...empty, reading: score(31, 6, 0.84), vocabulary: score(12, 9, 0.61), grammar: score(0, 4, 0), listening: score(3, 5, 0.42) };
  const counts = state === "new" ? [0, 0, 0, 0, 0, 0, 0] : state === "first" ? [0, 5, 0, 0, 0, 0, 0] : [reviews, 9, 4, 14, 0, 6, 3];
  const actions = todayActions(plan, nextRef, retry ? { id: retry.id, minutes: lessonMinutes(retry) } : null);
  return {
    language: lang,
    dailyMinutes: 15,
    plan,
    dueNow: reviews,
    nextDueAt: state === "new" ? null : "2026-01-15T12:00:00Z",
    nextLesson: next
      ? {
          id: next.lesson.id,
          number: next.lesson.isAssessment ? "" : `${next.unit.position}.${next.lesson.position}`,
          title: pickText(next.lesson.title, locale),
          canDo: pickText(next.lesson.canDo, locale),
          unitTitle: pickText(next.unit.title, locale),
          isMission: Boolean(next.lesson.isAssessment),
          started: progress.get(next.lesson.id)?.status === "in_progress",
          preview: lessonPreview(next.lesson, catalog.item),
        }
      : null,
    actions: state === "practice" ? actions.filter((a) => a.kind === "practice") : actions,
    missionRetry: retry ? { id: retry.id, title: pickText(retry.title, locale), canDo: pickText(retry.canDo, locale) } : null,
    dueTexts: reviews ? (lang === "ja" ? ["か", "き", "す", "ぬ", "ね", "ほ", "おはようございます", "すし", "いす"] : ["ㅏ", "ㅓ", "ㅂ", "나무", "바다", "안녕하세요"]) : [],
    forecast: counts.map((count, i) => ({ day: `2026-01-${14 + i}`, count })),
    retention: state === "first" ? { rate: null, reviews: 0, missing: 10 } : state === "mid" ? { rate: null, reviews: 9, missing: 1 } : { rate: 0.87, reviews: 46, missing: 0 },
    canDo: lessons
      .filter((l) => isStamped(l, progress))
      .reverse()
      .map((l) => ({ lessonId: l.id, text: pickText(l.canDo, locale), isMission: Boolean(l.isAssessment) })),
    unitCanDo: unit.lessons.filter((l) => !l.isAssessment).map((l) => pickText(l.canDo, locale)),
    isNew: state === "new",
    dayStreak: state === "new" ? 0 : state === "first" ? 1 : 6,
    weekMinutes: state === "new" || state === "first" ? 0 : 48,
    weekPracticed: state !== "new",
    competences,
    weak: weak
      ? [
          { key: "a", label: lang === "ja" ? "Partícula は (lê-se wa, escreve-se は)" : "이에요 × 예요 (com e sem 받침)", count: 5, itemIds: [] },
          { key: "miss:x:reading", label: lang === "ja" ? "ぬ · leitura" : "ㅓ · leitura", count: 3, itemIds: [] },
        ]
      : [],
    passport: { unitTitle: pickText(unit.title, locale), stamps: unit.lessons.map((l) => ({ ...passportStamp(l, lang, locale), done: isStamped(l, progress) })) },
    otherLanguage: lang === "ja" ? "ko" : null,
  };
}
