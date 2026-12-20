import "server-only";
import { cookies } from "next/headers";
import type { SupabaseClient } from "@supabase/supabase-js";
import { TRACKS, type Facet, type LocalizedText, type Track } from "@/modules/content/schema";
import { planDay, type DayPlan } from "@/modules/learning/daily-plan";
import { competenceScores, facetStatus, type Competence, type CompetenceScore } from "@/modules/learning/mastery";
import type { MemoryCard } from "@/modules/learning/memory";
import { buildReviewSession, reviewableKeys, reviewExerciseRefs, type DueKey, type ExerciseRef } from "@/modules/learning/review-session";
import { weakSpots, type WeakSpot } from "@/modules/learning/weak-spots";
import { publicExercise, type PublicExercise } from "@/modules/exercises/public";
import { catalog } from "@/server/content/catalog";
import { readAll } from "@/server/db/read-all";
import { pickText } from "@/modules/i18n/content";
import type { InstructionLocale } from "@/modules/i18n/locales";
import { courseTags, drillExercises, loadJourneys, tagContrast, tagLabel } from "./journey";
import { seededShuffle } from "@/modules/exercises/shuffle";
import { getProgress, getStudyStats, isStamped, isUnlocked, lessonGlyph, passportStamp, type PassportStamp } from "./queries";

export type Language = "ja" | "ko";

export type LearningProfile = { language: Language; dailyMinutes: number; track: Track; goal: string | null };

export async function getLearningLanguages(db: SupabaseClient): Promise<LearningProfile[]> {
  const { data } = await db.from("learning_profiles").select("language, daily_minutes, track, goal, created_at").order("created_at", { ascending: false });
  return (data ?? []).map((r) => ({
    language: r.language as Language,
    dailyMinutes: r.daily_minutes as number,
    track: (TRACKS as readonly string[]).includes(r.track as string) ? (r.track as Track) : "culture",
    goal: (r.goal as string | null) ?? null,
  }));
}

type MemoryRow = { item_id: string; facet: Facet; card: MemoryCard; due_at: string };

async function memoryRows(db: SupabaseClient, language: Language): Promise<MemoryRow[]> {
  return (await readAll(db, "memory_states", "item_id, facet, card, due_at", ["item_id", "facet"], { like: ["item_id", `${language}.%`] })) as unknown as MemoryRow[];
}

/** Exercícios que podem entrar na revisão (regra pura em reviewExerciseRefs). */
function exerciseRefs(language: Language, track: Track, opened: ReadonlySet<string>): ExerciseRef[] {
  return reviewExerciseRefs(catalog.course(language), track, opened);
}

/** Até 8 itens distintos, na ordem recebida, com o texto na língua-alvo. */
export function dueItems(itemIds: string[], limit = 8): DashboardData["dueItems"] {
  const seen = new Set<string>();
  const out: DashboardData["dueItems"] = [];
  for (const id of itemIds) {
    if (seen.has(id) || out.length >= limit) continue;
    seen.add(id);
    const item = catalog.item(id);
    if (item) out.push({ itemId: id, text: item.text, ...(item.romanization ? { romanization: item.romanization } : {}) });
  }
  return out;
}

/** Minutos estimados de uma aula (cerca de 40 s por passo). */
function lessonMinutes(lessonId: string) {
  const entry = catalog.lesson(lessonId);
  if (!entry) return 8;
  const steps = entry.lesson.blocks.reduce((n, b) => n + (b.kind === "exercises" ? b.exerciseIds.length : 1), 0);
  return Math.max(3, Math.round((steps * 40) / 60));
}

export type DashboardData = {
  language: Language;
  dailyMinutes: number;
  plan: DayPlan;
  dueNow: number;
  nextDueAt: string | null;
  nextLesson: { id: string; title: string; canDo: string; unitTitle: string; glyph: string; started: boolean } | null;
  /** Itens vencidos que a revisão consegue mostrar (até 8, sem repetir), para o painel mostrar o que vai ser revisado. */
  dueItems: { itemId: string; text: string; romanization?: string }[];
  dayStreak: number;
  weekMinutes: number;
  /** Houve prática na semana (mesmo que some menos de 1 minuto). */
  weekPracticed: boolean;
  competences: Record<Competence, CompetenceScore>;
  weak: WeakSpot[];
  passport: { unitTitle: string; stamps: (PassportStamp & { done: boolean })[] } | null;
  otherLanguage: Language | null;
};

export async function loadDashboard(db: SupabaseClient, language: Language, dailyMinutes: number, locale: InstructionLocale = "pt-BR", now = new Date()): Promise<DashboardData> {
  const course = catalog.course(language)!;
  const weekAgo = new Date(now.getTime() - 7 * 86_400_000).toISOString();
  const [progress, rows, stats, errors, attempts, languages, journeys] = await Promise.all([
    getProgress(),
    memoryRows(db, language),
    getStudyStats(db, now),
    readAll(db, "error_events", "tag, item_id, created_at", ["created_at", "id"], { gte: ["created_at", weekAgo] }),
    readAll(db, "attempts", "time_ms", ["created_at", "id"], { gte: ["created_at", weekAgo] }),
    getLearningLanguages(db),
    loadJourneys(db, language),
  ]);
  const overcome = new Set(journeys.filter((j) => j.status === "overcome").map((j) => j.tag));

  const lessons = course.units.flatMap((u) => u.lessons.map((l) => ({ lesson: l, unit: u })));
  const next = lessons.find(({ lesson }) => {
    const s = progress.get(lesson.id)?.status;
    return s !== "completed" && s !== "mastered" && isUnlocked(lesson, progress);
  });

  const nowIso = now.toISOString();
  // Só conta o que a sessão de revisão consegue mostrar (mesma regra de loadReviewSession).
  const track = languages.find((l) => l.language === language)?.track ?? "culture";
  const due = reviewableKeys(
    rows.filter((r) => r.due_at <= nowIso).map((r) => ({ itemId: r.item_id, facet: r.facet })),
    exerciseRefs(language, track, new Set(progress.keys())),
  );
  const upcoming = rows.filter((r) => r.due_at > nowIso).map((r) => r.due_at).sort();

  const weak = weakSpots(
    errors.map((e) => ({ tag: e.tag as string, itemId: e.item_id as string | null, createdAt: e.created_at as string })).filter((e) => belongsTo(language, e) && !overcome.has(e.tag)),
    now,
    (id) => catalog.item(id)?.text ?? null,
    3,
    locale,
  );

  const plan = planDay({
    dailyMinutes,
    dueReviews: due.length,
    nextLesson: next ? { id: next.lesson.id, minutes: lessonMinutes(next.lesson.id) } : undefined,
    weakSpots: weak.map((w) => w.key),
  });

  const unit = next?.unit ?? course.units.at(-1)!;
  const competences = await competenceScores(rows.map((r) => ({ facet: r.facet, card: r.card })), now);

  return {
    language,
    dailyMinutes,
    plan,
    dueNow: due.length,
    nextDueAt: upcoming[0] ?? null,
    nextLesson: next
      ? {
          id: next.lesson.id,
          title: pickText(next.lesson.title, locale),
          canDo: pickText(next.lesson.canDo, locale),
          unitTitle: pickText(next.unit.title, locale),
          glyph: lessonGlyph(next.lesson, language),
          started: progress.get(next.lesson.id)?.status === "in_progress",
        }
      : null,
    dueItems: dueItems(due.map((k) => k.itemId)),
    dayStreak: stats.dayStreak,
    weekMinutes: Math.round(attempts.reduce((s, a) => s + (a.time_ms as number), 0) / 60_000),
    weekPracticed: attempts.length > 0,
    competences,
    weak,
    passport: {
      unitTitle: pickText(unit.title, locale),
      stamps: unit.lessons.map((l) => ({ ...passportStamp(l, language, locale), done: isStamped(l, progress) })),
    },
    otherLanguage: (["ja", "ko"] as const).find((l) => l !== language && !languages.some((x) => x.language === l)) ?? null,
  };
}

/** Erros de um idioma só: pela tag do conteúdo, ou pelo item quando é "errou este item". */
function belongsTo(language: Language, e: { tag: string; itemId: string | null }): boolean {
  return e.tag.startsWith("miss:") ? Boolean(e.itemId?.startsWith(`${language}.`)) : courseTags(language).has(e.tag);
}

/** Erros nomeados e exercícios de cada um numa sessão de prática. */
const DRILL_TAGS = 3;
const DRILL_EXERCISES = 3;

/** Contraste mostrado antes do primeiro exercício de cada erro. */
export type DrillIntro = { label: string; contrast: LocalizedText };

export type ReviewSessionData = { intros: Record<string, DrillIntro>; language: Language; exercises: PublicExercise[]; dueTotal: number; nextDueAt: string | null; mode: "due" | "practice" };

/**
 * Sessão de revisão: facetas vencidas. No modo prática: primeiro os erros recorrentes ainda não superados,
 * cada um com o contraste e os exercícios dele; depois, os itens errados na semana.
 */
export async function loadReviewSession(
  db: SupabaseClient,
  language: Language,
  mode: "due" | "practice",
  limit: number,
  track: Track = "culture",
  locale: InstructionLocale = "pt-BR",
  now = new Date(),
): Promise<ReviewSessionData> {
  const [rows, progress] = await Promise.all([memoryRows(db, language), getProgress()]);
  const opened = new Set(progress.keys());
  const nowIso = now.toISOString();
  const day = nowIso.slice(0, 10);
  const intros: Record<string, DrillIntro> = {};
  const ids: string[] = [];
  let keys: DueKey[];
  if (mode === "practice") {
    const [missed, journeys] = await Promise.all([
      readAll(db, "error_events", "tag, item_id, created_at", ["created_at", "id"], { like: ["tag", "miss:%"], gte: ["created_at", new Date(now.getTime() - 7 * 86_400_000).toISOString()] }),
      loadJourneys(db, language),
    ]);
    for (const { tag } of journeys.filter((j) => j.status !== "overcome").slice(0, DRILL_TAGS)) {
      const picked = seededShuffle(drillExercises(language, tag, track, opened), `${day}:${tag}`).filter((ex) => !ids.includes(ex.id)).slice(0, DRILL_EXERCISES);
      const contrast = tagContrast(tag);
      if (picked.length > 0 && contrast) intros[picked[0].id] = { label: tagLabel(tag, locale), contrast };
      ids.push(...picked.map((ex) => ex.id));
    }
    const misses = new Map<string, number>();
    for (const e of missed) {
      const tag = e.tag as string;
      if (belongsTo(language, { tag, itemId: e.item_id as string | null })) misses.set(tag, (misses.get(tag) ?? 0) + 1);
    }
    // Mais errados primeiro: a montagem da sessão respeita a ordem de dueAt.
    keys = [...misses].sort((a, b) => b[1] - a[1]).map(([tag], i) => {
      const [, itemId, facet] = tag.split(":");
      return { itemId, facet: facet as Facet, dueAt: String(i).padStart(5, "0") };
    });
  } else {
    keys = rows.filter((r) => r.due_at <= nowIso).map((r) => ({ itemId: r.item_id, facet: r.facet, dueAt: r.due_at }));
  }
  const allRefs = exerciseRefs(language, track, opened);
  const refs = allRefs.filter((r) => !ids.includes(r.exercise.id));
  ids.push(...buildReviewSession(keys, refs, { limit: Math.max(0, limit - ids.length), seed: day }));
  const dueKeys = rows.filter((r) => r.due_at <= nowIso).map((r) => ({ itemId: r.item_id, facet: r.facet }));
  const upcoming = rows.filter((r) => r.due_at > nowIso).map((r) => r.due_at).sort();
  return {
    language,
    intros,
    exercises: ids.map((id) => publicExercise(catalog.exercise(id)!.exercise, { locale })),
    dueTotal: reviewableKeys(dueKeys, allRefs).length,
    nextDueAt: upcoming[0] ?? null,
    mode,
  };
}

export type VocabEntry = {
  itemId: string;
  text: string;
  reading?: string;
  romanization?: string;
  meaning: string;
  register?: string;
  kind: string;
  status: "learning" | "known";
  nextDueAt: string;
  facets: { facet: Facet; status: "learning" | "known" }[];
};

/** Itens que o aluno já praticou, com status por habilidade e a próxima revisão. */
export async function loadVocab(db: SupabaseClient, language: Language, locale: InstructionLocale = "pt-BR"): Promise<VocabEntry[]> {
  const rows = await memoryRows(db, language);
  const byItem = new Map<string, MemoryRow[]>();
  for (const r of rows) byItem.set(r.item_id, [...(byItem.get(r.item_id) ?? []), r]);
  const out: VocabEntry[] = [];
  for (const [itemId, list] of byItem) {
    const item = catalog.item(itemId);
    if (!item) continue;
    const facets = list.map((r) => ({ facet: r.facet, status: (facetStatus(r.card) === "known" ? "known" : "learning") as "learning" | "known" }));
    out.push({
      itemId,
      text: item.text,
      reading: item.reading,
      romanization: item.romanization,
      meaning: pickText(item.meaning, locale),
      register: item.register,
      kind: item.kind,
      status: facets.every((f) => f.status === "known") ? "known" : "learning",
      nextDueAt: list.map((r) => r.due_at).sort()[0],
      facets,
    });
  }
  return out.sort((a, b) => a.nextDueAt.localeCompare(b.nextDueAt));
}

export type ScriptChar = { itemId: string; text: string; romanization?: string; mnemonic?: string; status: "new" | "learning" | "known" };

/** Caracteres do curso (kana ou jamo) com o status de leitura do aluno. */
export async function loadScript(db: SupabaseClient, language: Language, locale: InstructionLocale = "pt-BR"): Promise<ScriptChar[]> {
  const course = catalog.course(language);
  if (!course) return [];
  const rows = await memoryRows(db, language);
  const reading = new Map(rows.filter((r) => r.facet === "reading").map((r) => [r.item_id, r.card]));
  return course.items
    .filter((i) => i.kind === "kana" || i.kind === "jamo")
    .map((i) => ({
      itemId: i.id,
      text: i.text,
      romanization: i.romanization,
      mnemonic: i.mnemonic ? pickText(i.mnemonic, locale) : undefined,
      status: facetStatus(reading.get(i.id) ?? null),
    }));
}

export const ACTIVE_LANGUAGE_COOKIE = "kotono-lang";

/**
 * Idioma ativo: o escolhido no seletor (cookie), se o aluno estuda esse idioma; senão, o mais recente.
 * Retorna null quando o aluno ainda não fez o onboarding.
 */
export async function getActiveLearning(db: SupabaseClient) {
  const languages = await getLearningLanguages(db);
  if (languages.length === 0) return null;
  const chosen = (await cookies()).get(ACTIVE_LANGUAGE_COOKIE)?.value;
  const active = languages.find((l) => l.language === chosen) ?? languages[0];
  return { active, languages: languages.map((l) => l.language) };
}
