import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { contrasts } from "../../../content";
import type { ExerciseDefinition, Facet, LocalizedText, Track } from "@/modules/content/schema";
import type { InstructionLocale } from "@/modules/i18n/locales";
import { errorJourneys, trainedTags, type ErrorJourney } from "@/modules/learning/error-journey";
import { facetStatus, isLessonMastered } from "@/modules/learning/mastery";
import type { MemoryCard } from "@/modules/learning/memory";
import { TAG_LABELS } from "@/modules/learning/weak-spots";
import { catalog } from "@/server/content/catalog";
import { getProgress, getTimezone, isStamped } from "./queries";

type Language = "ja" | "ko";

const courseLessons = (language: Language) => catalog.course(language)?.units.flatMap((u) => u.lessons) ?? [];

/** Tags que aparecem no conteúdo do idioma: separa os erros de japonês dos de coreano. */
export function courseTags(language: Language): Set<string> {
  return new Set(courseLessons(language).flatMap((l) => l.exercises.flatMap(trainedTags)));
}

export const tagLabel = (tag: string, locale: InstructionLocale) => TAG_LABELS[tag]?.[locale] ?? tag;
export const tagContrast = (tag: string): LocalizedText | null => contrasts[tag] ?? null;

/** Exercícios que treinam um erro: os das aulas já abertas pelo aluno (não os da Missão) e os extras delas, na trilha dele. */
export function drillExercises(language: Language, tag: string, track: Track, opened: ReadonlySet<string>): ExerciseDefinition[] {
  return courseLessons(language)
    .filter((l) => !l.isAssessment && opened.has(l.id))
    .flatMap((l) =>
      l.exercises.filter((ex) => {
        if (!trainedTags(ex).includes(tag)) return false;
        if (ex.variantOf) return ex.track === track;
        return !l.exercises.some((v) => v.variantOf === ex.id && v.track === track);
      }),
    );
}

type RowFilter = { eq?: [column: string, value: boolean | string]; like?: [column: string, pattern: string]; notLike?: [column: string, pattern: string] };

/** Lê uma tabela inteira em páginas: o Supabase devolve no máximo 1000 linhas por consulta. */
export async function readAll(db: SupabaseClient, table: string, columns: string, orderBy: string[], filter: RowFilter = {}): Promise<Record<string, unknown>[]> {
  const PAGE = 1000;
  const rows: Record<string, unknown>[] = [];
  for (let from = 0; ; from += PAGE) {
    let query = db.from(table).select(columns);
    if (filter.eq) query = query.eq(...filter.eq);
    if (filter.like) query = query.like(...filter.like);
    if (filter.notLike) query = query.not(filter.notLike[0], "like", filter.notLike[1]);
    // A ordem precisa ser única, ou linhas empatadas podem repetir ou sumir entre as páginas.
    for (const column of orderBy) query = query.order(column, { ascending: true });
    const { data, error } = await query.range(from, from + PAGE - 1);
    if (error) throw new Error(`${table}: ${error.message}`);
    const page = (data ?? []) as unknown as Record<string, unknown>[];
    rows.push(...page);
    if (page.length < PAGE) return rows;
  }
}

/** Erros nomeados que já foram recorrentes, com o progresso até a superação. */
export async function loadJourneys(db: SupabaseClient, language: Language): Promise<ErrorJourney[]> {
  const tags = courseTags(language);
  const [errors, successes, timeZone] = await Promise.all([
    readAll(db, "error_events", "tag, created_at", ["created_at", "id"], { notLike: ["tag", "miss:%"] }),
    readAll(db, "attempts", "exercise_id, created_at", ["created_at", "id"], { eq: ["correct", true], like: ["exercise_id", `${language}.%`] }),
    getTimezone(db),
  ]);
  return errorJourneys(
    errors.filter((e) => tags.has(e.tag as string)).map((e) => ({ tag: e.tag as string, createdAt: e.created_at as string })),
    successes.map((s) => ({ exerciseId: s.exercise_id as string, createdAt: s.created_at as string })),
    (id) => {
      const entry = catalog.exercise(id);
      return entry ? trainedTags(entry.exercise) : [];
    },
    timeZone,
  );
}

type MemoryRow = { item_id: string; facet: Facet; card: MemoryCard };

async function statusLookup(db: SupabaseClient) {
  const rows = (await readAll(db, "memory_states", "item_id, facet, card", ["item_id", "facet"])) as unknown as MemoryRow[];
  const status = new Map(rows.map((r) => [`${r.item_id}|${r.facet}`, facetStatus(r.card)]));
  return { rows, statusOf: (itemId: string, facet: Facet) => status.get(`${itemId}|${facet}`) ?? ("new" as const) };
}

/** Ids das aulas em que tudo o que é treinado já está conhecido. */
export async function masteredLessonIds(db: SupabaseClient): Promise<Set<string>> {
  const { statusOf } = await statusLookup(db);
  return new Set(catalog.courses().flatMap((c) => c.units.flatMap((u) => u.lessons.filter((l) => isLessonMastered(l, statusOf)).map((l) => l.id))));
}

export type LearnerSummary = {
  language: Language;
  /** Itens com todas as habilidades praticadas conhecidas. */
  mastered: { id: string; text: string }[];
  practiced: number;
  lessonsDone: number;
  lessonsMastered: number;
  missionsPassed: number;
  journeys: (ErrorJourney & { label: string })[];
};

/** O que a tela "Você" mostra de um idioma. */
export async function loadLearnerSummary(db: SupabaseClient, language: Language, locale: InstructionLocale): Promise<LearnerSummary> {
  const [{ rows, statusOf }, progress, journeys] = await Promise.all([statusLookup(db), getProgress(), loadJourneys(db, language)]);
  const byItem = new Map<string, boolean>();
  for (const r of rows) {
    if (!r.item_id.startsWith(`${language}.`)) continue;
    byItem.set(r.item_id, (byItem.get(r.item_id) ?? true) && facetStatus(r.card) === "known");
  }
  const lessons = courseLessons(language);
  return {
    language,
    mastered: [...byItem].filter(([, known]) => known).flatMap(([id]) => {
      const item = catalog.item(id);
      return item ? [{ id, text: item.text }] : [];
    }),
    practiced: byItem.size,
    lessonsDone: lessons.filter((l) => !l.isAssessment && isStamped(l, progress)).length,
    lessonsMastered: lessons.filter((l) => !l.isAssessment && isLessonMastered(l, statusOf)).length,
    missionsPassed: lessons.filter((l) => l.isAssessment && isStamped(l, progress)).length,
    journeys: journeys.map((j) => ({ ...j, label: tagLabel(j.tag, locale) })),
  };
}
