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

// A session is transient and per tab. Never include answers or the user's draft.
const sessionKey = z.string().refine((k) => keys.includes(k));
const checkpoint = z.object({
  date: z.string(),
  mode: z
    .number()
    .int()
    .min(0)
    .max(lessons.length - 1)
    .nullable(),
  id: sessionKey,
  goal: z.union([z.literal(2), z.literal(6), z.literal(18)]),
  count: z.number().int().min(0).max(18),
  hard: z.array(sessionKey).max(18),
  summary: z.boolean(),
  difficult: z.boolean(),
});
export function resumePractice(raw: string | null, time: number, deck: Deck) {
  if (!raw) return null;
  try {
    const s = checkpoint.parse(JSON.parse(raw));
    if (s.date !== new Date(time).toDateString() || s.count > s.goal)
      return null;
    const scope = s.mode === null ? keys : lessons[s.mode].ids;
    if (
      !scope.includes(s.id) ||
      s.hard.some((k) => !deck[k] || !scope.includes(k))
    )
      return null;
    if (s.difficult && !s.hard.includes(s.id)) return null;
    if (!s.difficult && !s.summary) {
      const next = plan(deck, time, s.mode, 1)[0];
      if (
        next &&
        ((!deck[s.id] && deck[next]) ||
          (deck[s.id] && Date.parse(deck[s.id].dueAt) > time))
      )
        s.id = next;
    }
    return s;
  } catch {
    return null;
  }
}
export function resumeClock(raw: string | null, time: number) {
  if (!raw) return null;
  try {
    const state = z
      .object({
        date: z.string(),
        minutes: z.union([z.literal(5), z.literal(25), z.literal(60)]),
        left: z.number().int().nonnegative(),
        end: z.number().int().nonnegative(),
      })
      .parse(JSON.parse(raw));
    if (
      state.date !== new Date(time).toDateString() ||
      state.left > state.minutes * 60
    )
      return null;
    if (state.end) {
      state.left = Math.max(0, Math.ceil((state.end - time) / 1000));
      if (state.left > state.minutes * 60) return null;
      if (!state.left) state.end = 0;
    }
    return state;
  } catch {
    return null;
  }
}
export function nextPracticeLesson(
  deck: Deck,
  time: number,
  mode: number | null,
) {
  if (mode === null || plan(deck, time, mode, 1).length > 0) return null;
  const index = lessons.findIndex(
    (_, i) => i > mode && plan(deck, time, i, 1).length > 0,
  );
  return index < 0 ? null : index;
}
