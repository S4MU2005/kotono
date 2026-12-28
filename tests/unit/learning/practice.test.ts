import { test, expect } from "vitest";
import { readDeck, keys, topics, queue } from "@/modules/learning/practice";
import { reviewMemory, createMemory } from "@/modules/learning/memory";
test("keeps both languages separate across reload and due time", async () => {
  const date = new Date("2026-12-01T12:00:00Z");
  const { card } = await reviewMemory(await createMemory(date), "good", date);
  const deck = readDeck(JSON.stringify({ ja水: card }));
  expect(queue(deck, +date)[0]).toBe("zh水");
  expect(queue(deck, Date.parse(card.dueAt))[0]).toBe("ja水");
  expect(new Set(keys).size).toBe(14);
});
test("preserves damaged data by refusing to overwrite it", () =>
  expect(() => readDeck('{"ja水":{}}')).toThrow());
test("uses natural Chinese words rather than identical glyphs", () => {
  expect(topics[2].zh.word).toBe("书");
  for (const row of topics) expect(row.zh.line).toContain(row.zh.word);
});
