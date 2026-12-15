import type { Facet } from "@/modules/content/schema";
import type { InstructionLocale } from "@/modules/i18n/locales";
import { RECURRING_COUNT } from "./error-journey";

/** Nome em português de cada tag de erro conhecida (conteúdo). */
export const TAG_LABELS: Record<string, Record<InstructionLocale, string>> = {
  "particle.wa_ha": { "pt-BR": "Partícula は (lê-se wa, escreve-se は)", en: "Particle は (read wa, written は)" },
  "particle.wo": { "pt-BR": "Partícula を × は", en: "Particle を vs は" },
  "particle.no_ka": { "pt-BR": "か para perguntar × の", en: "か for questions vs の" },
  "particle.no_wa": { "pt-BR": "の (de) × は (tópico)", en: "の (of) vs は (topic)" },
  "suffix.san_self": { "pt-BR": "Não usar さん para si mesmo", en: "Don't use さん for yourself" },
  "suffix.jin_missing": { "pt-BR": "País + じん para nacionalidade", en: "Country + じん for nationality" },
  "negation.janai": { "pt-BR": "Negativa じゃないです", en: "Negative じゃないです" },
  "particle.to": { "pt-BR": "と para somar coisas", en: "と to add things up" },
  "kana.dakuten": { "pt-BR": "Marquinhas do dakuten (か × が)", en: "Dakuten marks (か vs が)" },
  "mora.small_kana": { "pt-BR": "ゃ ゅ ょ pequenos", en: "Small ゃ ゅ ょ" },
  "mora.long_vowel": { "pt-BR": "Vogal longa", en: "Long vowels" },
  "script.katakana": { "pt-BR": "Katakana para palavras estrangeiras", en: "Katakana for foreign words" },
  "demo.distance": { "pt-BR": "これ × それ × あれ", en: "これ vs それ vs あれ" },
  "demo.distance_ko": { "pt-BR": "이거 × 그거 × 저거", en: "이거 vs 그거 vs 저거" },
  "negation.eopseoyo": { "pt-BR": "없어요, o contrário de 있어요", en: "없어요, the opposite of 있어요" },
  "particle.e": { "pt-BR": "에 (lugar) × 이/가", en: "에 (place) vs 이/가" },
  "position.order": { "pt-BR": "Ordem da posição (책상 위에)", en: "Position word order (책상 위에)" },
  "number.sino_order": { "pt-BR": "십오 (15) × 오십 (50)", en: "십오 (15) vs 오십 (50)" },
  "number.sound_change": { "pt-BR": "Centenas que mudam de som", en: "Hundreds that change sound" },
  "copula.ieyo_yeyo": { "pt-BR": "이에요 × 예요 (com e sem 받침)", en: "이에요 vs 예요 (with and without 받침)" },
  "particle.eun_neun": { "pt-BR": "은 × 는", en: "은 vs 는" },
  "particle.i_ga": { "pt-BR": "이 × 가 antes de 아니에요", en: "이 vs 가 before 아니에요" },
  "batchim.missing": { "pt-BR": "받침 (consoante final)", en: "받침 (final consonant)" },
};

const FACET_LABELS: Record<InstructionLocale, Record<Facet, string>> = {
  "pt-BR": { meaning_recognition: "significado", meaning_recall: "como se diz", reading: "leitura", listening: "escuta", writing: "escrita", usage: "uso" },
  en: { meaning_recognition: "meaning", meaning_recall: "how to say it", reading: "reading", listening: "listening", writing: "writing", usage: "usage" },
};

export type ErrorEvent = { tag: string; itemId: string | null; createdAt: string };
export type WeakSpot = { key: string; label: string; count: number; itemIds: string[] };

/**
 * Erros recorrentes dos últimos 7 dias: a mesma tag, ou o mesmo item+habilidade, 3 vezes ou mais
 * (docs/LEARNING_ENGINE.md §8).
 */
export function weakSpots(
  events: ErrorEvent[],
  now: Date,
  itemText: (id: string) => string | null,
  limit = 3,
  locale: InstructionLocale = "pt-BR",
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
    if (g.count < RECURRING_COUNT) continue;
    if (tag.startsWith("miss:")) {
      const [, itemId, facet] = tag.split(":");
      const text = itemText(itemId);
      if (!text) continue;
      spots.push({ key: tag, label: `${text} · ${FACET_LABELS[locale][facet as Facet] ?? facet}`, count: g.count, itemIds: [itemId] });
    } else {
      spots.push({ key: tag, label: TAG_LABELS[tag]?.[locale] ?? tag, count: g.count, itemIds: [...g.itemIds] });
    }
  }
  return spots.sort((a, b) => b.count - a.count).slice(0, limit);
}
