import type { Facet } from "@/modules/content/schema";

/** Nome em português de cada tag de erro conhecida (conteúdo). */
export const TAG_LABELS: Record<string, string> = {
  "particle.wa_ha": "Partícula は (lê-se wa, escreve-se は)",
  "particle.wo": "Partícula を × は",
  "particle.no_ka": "か para perguntar × の",
  "particle.no_wa": "の (de) × は (tópico)",
  "suffix.san_self": "Não usar さん para si mesmo",
  "suffix.jin_missing": "País + じん para nacionalidade",
  "negation.janai": "Negativa じゃないです",
  "copula.ieyo_yeyo": "이에요 × 예요 (com e sem 받침)",
  "particle.eun_neun": "은 × 는",
  "particle.i_ga": "이 × 가 antes de 아니에요",
  "batchim.missing": "받침 (consoante final)",
};

const FACET_LABELS: Record<Facet, string> = {
  meaning_recognition: "significado",
  meaning_recall: "como se diz",
  reading: "leitura",
  listening: "escuta",
  writing: "escrita",
  usage: "uso",
};

export type ErrorEvent = { tag: string; itemId: string | null; createdAt: string };
export type WeakSpot = { key: string; label: string; count: number; itemIds: string[] };

/**
 * Erros recorrentes dos últimos 7 dias: a mesma tag de erro conhecida 2 vezes ou mais,
 * ou o mesmo item+habilidade errado 3 vezes ou mais (docs/LEARNING_ENGINE.md §8).
 */
export function weakSpots(
  events: ErrorEvent[],
  now: Date,
  itemText: (id: string) => string | null,
  limit = 3,
): WeakSpot[] {
  const since = now.getTime() - 7 * 86_400_000;
  const recent = events.filter((e) => new Date(e.createdAt).getTime() >= since);
  const groups = new Map<string, { count: number; itemIds: Set<string> }>();
  for (const e of recent) {
    const g = groups.get(e.tag) ?? { count: 0, itemIds: new Set<string>() };
    g.count += 1;
    if (e.itemId) g.itemIds.add(e.itemId);
    groups.set(e.tag, g);
  }
  const spots: WeakSpot[] = [];
  for (const [tag, g] of groups) {
    if (tag.startsWith("miss:")) {
      if (g.count < 3) continue;
      const [, itemId, facet] = tag.split(":");
      const text = itemText(itemId);
      if (!text) continue;
      spots.push({ key: tag, label: `${text} · ${FACET_LABELS[facet as Facet] ?? facet}`, count: g.count, itemIds: [itemId] });
    } else {
      if (g.count < 2) continue;
      spots.push({ key: tag, label: TAG_LABELS[tag] ?? tag, count: g.count, itemIds: [...g.itemIds] });
    }
  }
  return spots.sort((a, b) => b.count - a.count).slice(0, limit);
}
