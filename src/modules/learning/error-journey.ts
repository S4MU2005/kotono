import type { ExerciseDefinition } from "@/modules/content/schema";
import { localDayKey } from "./streak";

/** Erros nomeados que um exercício consegue detectar (e, portanto, treinar). */
export function trainedTags(ex: ExerciseDefinition): string[] {
  const key = ex.answerKey;
  const tags = new Set<string>();
  if ("tag" in key) tags.add(key.tag);
  if ("knownErrors" in key) for (const e of key.knownErrors ?? []) tags.add(e.tag);
  if ("script" in key && key.script === "katakana") tags.add("script.katakana");
  return [...tags];
}

/** Um erro vira recorrente com 3 ocorrências em 7 dias (docs/LEARNING_ENGINE.md §8). */
export const RECURRING_COUNT = 3;
export const RECURRING_WINDOW_MS = 7 * 86_400_000;
/** E é superado com acertos em 3 dias diferentes, todos depois do dia do último erro. */
export const OVERCOME_DAYS = 3;

export type ErrorJourney = {
  tag: string;
  errors: number;
  lastErrorAt: string;
  /** Dias com acerto depois do dia do último erro (para em 3). */
  goodDays: number;
  status: "recurring" | "improving" | "overcome";
};

/**
 * Caminho de cada erro que já foi recorrente, calculado do histórico.
 * Acertar no mesmo dia do erro não conta: pode ser só a resposta que acabou de aparecer.
 */
export function errorJourneys(
  errors: { tag: string; createdAt: string }[],
  successes: { exerciseId: string; createdAt: string }[],
  tagsOf: (exerciseId: string) => string[],
  timeZone: string,
): ErrorJourney[] {
  const times = new Map<string, number[]>();
  for (const e of errors) {
    if (e.tag.startsWith("miss:")) continue;
    times.set(e.tag, [...(times.get(e.tag) ?? []), new Date(e.createdAt).getTime()]);
  }
  const out: ErrorJourney[] = [];
  for (const [tag, list] of times) {
    list.sort((a, b) => a - b);
    const wasRecurring = list.some((t, i) => i + 1 >= RECURRING_COUNT && t - list[i + 1 - RECURRING_COUNT] <= RECURRING_WINDOW_MS);
    if (!wasRecurring) continue;
    const last = new Date(list[list.length - 1]);
    const lastDay = localDayKey(last, timeZone);
    const days = new Set(
      successes
        .filter((s) => new Date(s.createdAt) > last && tagsOf(s.exerciseId).includes(tag))
        .map((s) => localDayKey(new Date(s.createdAt), timeZone))
        .filter((day) => day > lastDay),
    );
    const goodDays = Math.min(days.size, OVERCOME_DAYS);
    out.push({
      tag,
      errors: list.length,
      lastErrorAt: last.toISOString(),
      goodDays,
      status: goodDays >= OVERCOME_DAYS ? "overcome" : goodDays > 0 ? "improving" : "recurring",
    });
  }
  return out.sort((a, b) => b.lastErrorAt.localeCompare(a.lastErrorAt));
}
