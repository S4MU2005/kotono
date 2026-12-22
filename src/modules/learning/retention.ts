import type { Grade } from "./grading";
import { retentionRate } from "./mastery";

/** Uma linha de `review_logs`. */
export type ReviewLog = { itemId: string; facet: string; grade: Grade; reviewedAt: string };

/** Menos do que isto não diz nada: o número fica escondido. */
export const MIN_RETENTION_REVIEWS = 10;
/** Intervalo a partir do qual lembrar prova memória, e não a mesma sessão ("no dia seguinte"). */
const SPACED_MS = 20 * 3_600_000;
const WINDOW_MS = 30 * 86_400_000;

export type Retention = {
  /** Fração lembrada; null enquanto faltam revisões. */
  rate: number | null;
  /** Revisões que contam. */
  reviews: number;
  /** Quantas ainda faltam para mostrar o número. */
  missing: number;
};

/**
 * Retenção dos últimos 30 dias num idioma: só contam as respostas dadas 20 h ou mais depois da resposta
 * anterior do mesmo item e habilidade. Passe o histórico inteiro, em qualquer ordem: a primeira resposta
 * da janela precisa da anterior, que pode ser mais antiga.
 */
export function spacedRetention(logs: ReviewLog[], language: "ja" | "ko", now: Date): Retention {
  const sorted = logs
    .filter((l) => l.itemId.startsWith(`${language}.`))
    .map((l) => ({ ...l, at: Date.parse(l.reviewedAt) }))
    .sort((a, b) => a.at - b.at);
  const since = now.getTime() - WINDOW_MS;
  const last = new Map<string, number>();
  const grades: Grade[] = [];
  for (const log of sorted) {
    const key = `${log.itemId}|${log.facet}`;
    const previous = last.get(key);
    last.set(key, log.at);
    if (previous !== undefined && log.at - previous >= SPACED_MS && log.at >= since && log.at <= now.getTime()) grades.push(log.grade);
  }
  const missing = Math.max(0, MIN_RETENTION_REVIEWS - grades.length);
  return { rate: missing > 0 ? null : retentionRate(grades), reviews: grades.length, missing };
}
