import { z } from "zod";
import type { MemoryCard } from "./memory";
import data from "../../../content/practice.json";

const word = z.string().min(1);
const rows = z
  .array(
    z.tuple([word, word, word, word, word, word, word, word, word, word, word]),
  )
  .length(7)
  .parse(data.cards);
const chinese: Record<string, string> = { 本: "书", 月: "月亮", 日: "天" };
export const topics = rows.map(
  ([glyph, pt, en, kana, romaji, pinyin, ko, ja, zh, ptLine, enLine]) => ({
    glyph,
    pt,
    en,
    ko,
    ptLine,
    enLine,
    ja: {
      word: glyph === "茶" ? "お茶" : glyph,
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
