import readings from "../../../content/practice-readings.json";
import course from "../../../content/practice-lessons.json";
import { z } from "zod";
import type { MemoryCard } from "./memory";
import data from "../../../content/practice.json";

const word = z.string().min(1);
const rows = z
  .array(
    z.tuple([word, word, word, word, word, word, word, word, word, word, word]),
  )
  .length(21)
  .parse(data.cards);
const chinese: Record<string, string> = {
  本: "书",
  月: "月亮",
  日: "天",
  魚: "鱼",
  紙: "纸",
  駅: "火车站",
  車: "汽车",
  道: "路",
  友: "朋友",
  母: "妈妈",
  川: "河",
  星: "星星",
  朝: "早上",
};
export const topics = rows.map(
  ([glyph, pt, en, kana, romaji, pinyin, ko, ja, zh, ptLine, enLine]) => ({
    glyph,
    lines: z
      .tuple([word, word, word])
      .parse(readings.lines[glyph as keyof typeof readings.lines]),
    pt,
    en,
    ko,
    ptLine,
    enLine,
    ja: {
      word: glyph === "茶" ? "お茶" : glyph === "友" ? "友達" : glyph,
      reading: kana + " · " + romaji,
      line: ja,
    },
    zh: { word: chinese[glyph] ?? glyph, reading: pinyin, line: zh },
  }),
);
export type Deck = Record<string, MemoryCard>;
export type Target = "ja" | "zh";
export const keys = topics.flatMap(({ glyph }) => ["ja" + glyph, "zh" + glyph]);
export function queue(deck: Deck, now: number) {
  const due = keys
    .filter((k) => deck[k] && Date.parse(deck[k].dueAt) <= now)
    .sort((a, b) => Date.parse(deck[a].dueAt) - Date.parse(deck[b].dueAt));
  return [...due, ...keys.filter((k) => !deck[k])];
}
export function readDeck(raw: string | null): Deck {
  const card = z
    .object({
      dueAt: z.iso.datetime(),
      lastReviewAt: z.iso.datetime().nullable(),
      difficulty: z.number(),
      stability: z.number(),
      state: z.number(),
      reps: z.number(),
      lapses: z.number(),
      scheduledDays: z.number(),
      learningStep: z.number(),
    })
    .passthrough();
  return z.record(z.string(), card).parse(JSON.parse(raw ?? "{}")) as Deck;
}

export const lessons = z
  .array(z.tuple([word, word, word, word, word, word, word, word]))
  .length(7)
  .parse(course.lessons)
  .map(([glyphs, pt, en, ptTask, enTask, sounds, ptHint, enHint]) => ({
    glyphs,
    pt,
    en,
    ptTask,
    enTask,
    sounds,
    ptHint,
    enHint,
    ids: Array.from(glyphs).flatMap((c) => ["ja" + c, "zh" + c]),
  }));
export function plan(
  deck: Deck,
  now: number,
  lesson: number | null,
  limit: number,
) {
  const pending = queue(deck, now);
  const order =
    lesson === null ? lessons.flatMap((x) => x.ids) : lessons[lesson].ids;
  const due = pending.filter(
    (k) => deck[k] && (lesson === null || order.includes(k)),
  );
  const fresh = order.filter((k) => !deck[k]);
  return [...due, ...fresh].slice(0, limit);
}
export function latest(local: Deck, remote: Deck): Deck {
  const merged = { ...local };
  for (const key of keys) {
    const newer = remote[key];
    if (
      newer &&
      (!local[key] ||
        Date.parse(newer.lastReviewAt ?? newer.dueAt) >
          Date.parse(local[key].lastReviewAt ?? local[key].dueAt))
    )
      merged[key] = newer;
  }
  return merged;
}
