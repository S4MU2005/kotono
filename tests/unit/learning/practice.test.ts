import { test, expect } from "vitest";
import { readDeck, keys, topics, queue } from "@/modules/learning/practice";
import { reviewMemory, createMemory } from "@/modules/learning/memory";
test("keeps both languages separate across reload and due time", async () => {
  const date = new Date("2026-12-01T12:00:00Z");
  const { card } = await reviewMemory(await createMemory(date), "good", date);
  const deck = readDeck(JSON.stringify({ ja水: card }));
  expect(queue(deck, +date)[0]).toBe("zh水");
  expect(queue(deck, Date.parse(card.dueAt))[0]).toBe("ja水");
  expect(new Set(keys).size).toBe(42);
});
test("preserves damaged data by refusing to overwrite it", () =>
  expect(() => readDeck('{"ja水":{}}')).toThrow());
test("uses natural Chinese words rather than identical glyphs", () => {
  expect(topics[2].zh.word).toBe("书");
  for (const row of topics) expect(row.zh.line).toContain(row.zh.word);
});

import { lessons, plan } from "@/modules/learning/practice";
import { merge, snapshot } from "@/modules/learning/notebook";
import { existsSync } from "node:fs";
test("each concept is covered once, every drill has local strokes", () => {
  expect(lessons.flatMap((l) => l.ids).sort()).toEqual([...keys].sort());
  for (const t of topics) {
    for (const c of t.zh.word)
      expect(existsSync("node_modules/hanzi-writer-data/" + c + ".json")).toBe(
        true,
      );
    expect(
      existsSync("public/practice/" + t.glyph.codePointAt(0) + ".svg"),
    ).toBe(true);
  }
});
test("a short session prioritizes due reviews over new items", async () => {
  const time = new Date("2026-12-01T08:00:00Z");
  const { card } = await reviewMemory(await createMemory(time), "again", time);
  const deck = { zh駅: card };
  expect(plan(deck, +time, null, 2)).toEqual(["ja水", "zh水"]);
  expect(plan(deck, Date.parse(card.dueAt), null, 2)).toEqual(["zh駅", "ja水"]);
  expect(plan(deck, Date.parse(card.dueAt), 0, 6)).not.toContain("zh駅");
});
test("merge retains newer reviews and removal of bookmarks, rejects bad backups", async () => {
  const then = new Date("2026-12-01T08:00:00Z"),
    now = new Date("2026-12-03T08:00:00Z");
  const old = (await reviewMemory(await createMemory(then), "again", then))
    .card;
  const fresh = (await reviewMemory(old, "good", now)).card;
  const a = snapshot.parse({
    version: 2,
    cards: { ja水: old, zh茶: old },
    marks: { zh茶: { on: true, at: then.toISOString() } },
  });
  const b = snapshot.parse({
    version: 2,
    cards: { ja水: fresh },
    marks: { zh茶: { on: false, at: now.toISOString() } },
  });
  expect(merge(a, b)).toEqual(merge(b, a));
  expect(merge(a, b).cards["ja水"].reps).toBe(2);
  expect(merge(a, b).marks["zh茶"].on).toBe(false);
  expect(() => snapshot.parse({ ...a, cards: { unknown: old } })).toThrow();
  expect(() => snapshot.parse({ ...a, cards: { ja水: {} } })).toThrow();
});

import {
  resumePractice,
  resumeClock,
  nextPracticeLesson,
} from "@/modules/learning/practice";
test("resume restores lesson, keeps review scope and discards malformed or stale sessions", async () => {
  const date = new Date("2026-12-01T12:00:00Z");
  const card = (await reviewMemory(await createMemory(date), "hard", date))
    .card;
  const entry = {
    id: "ja駅",
    goal: 2,
    mode: 3,
    count: 2,
    date: date.toDateString(),
    hard: ["ja駅"],
    difficult: true,
    summary: false,
  };
  const deck = { ja駅: card };
  expect(resumePractice(JSON.stringify(entry), +date, deck)).toMatchObject(
    entry,
  );
  expect(
    resumePractice(JSON.stringify(entry), +date + 86400000, deck),
  ).toBeNull();
  expect(
    resumePractice(JSON.stringify({ ...entry, mode: 0 }), +date, deck),
  ).toBeNull();
  expect(resumePractice("{}", +date, deck)).toBeNull();
  expect(resumePractice("{", +date, deck)).toBeNull();
  expect(resumePractice(JSON.stringify(entry), +date, {})).toBeNull();
});
test("active timer follows wall time, paused and expired timers remain stationary", () => {
  const time = Date.parse("2026-12-01T12:00:00Z");
  const entry = {
    minutes: 5,
    left: 90,
    date: new Date(time).toDateString(),
    end: time + 90000,
  };
  expect(resumeClock(JSON.stringify(entry), time + 1000)?.left).toBe(89);
  expect(resumeClock(JSON.stringify(entry), time + 99000)).toMatchObject({
    left: 0,
    end: 0,
  });
  expect(
    resumeClock(JSON.stringify({ ...entry, end: 0 }), time + 99000)?.left,
  ).toBe(90);
});
test("short sessions continue the same lesson before advancing", async () => {
  const now = new Date("2026-12-01T12:00:00Z");
  const card = (await reviewMemory(await createMemory(now), "easy", now)).card;
  const deck = Object.fromEntries(lessons[0].ids.map((k) => [k, card]));
  expect(nextPracticeLesson({}, +now, 0)).toBeNull();
  expect(nextPracticeLesson(deck, +now, 0)).toBe(1);
  expect(nextPracticeLesson(deck, +now, null)).toBeNull();
});

import {
  dueTranslations,
  waitMs,
  comparable,
} from "@/modules/learning/translation";
test("translation prompts unlock exactly 24 hours later, oldest first", () => {
  const time = Date.parse("2026-12-29T12:00:00Z");
  const notes = {
    zh水: new Date(time + 1000).toISOString(),
    ja水: new Date(time).toISOString(),
  };
  expect(dueTranslations(notes, time + waitMs - 1)).toEqual([]);
  expect(dueTranslations(notes, time + waitMs)).toEqual(["ja水"]);
  expect(dueTranslations(notes, time + waitMs + 1000)).toEqual([
    "ja水",
    "zh水",
  ]);
  expect(comparable("  水をください。")).toBe(comparable("水をください"));
  expect(comparable("shū")).not.toBe(comparable("shù"));
});
test("old backups and new prompts can be combined", () => {
  const old = snapshot.parse({ version: 2, cards: {}, marks: {} });
  const next = snapshot.parse({
    ...old,
    translations: { zh水: "2026-12-28T21:00:00.000Z" },
  });
  expect(merge(next, old).translations).toEqual(next.translations);
});
