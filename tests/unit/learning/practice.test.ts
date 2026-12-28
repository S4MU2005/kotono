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
