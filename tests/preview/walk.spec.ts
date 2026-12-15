import { expect, test } from "@playwright/test";
import { courses } from "../../content";
import { walkLesson } from "../e2e/solve";

const only = process.env.LESSONS ?? "";
const track = process.env.TRACK ?? "culture";
const explain = process.env.EXPLAIN ?? "pt-BR";

for (const lesson of courses.flatMap((c) => c.units.flatMap((u) => u.lessons)).filter((l) => l.id.startsWith(only))) {
  test(`${lesson.id} do começo ao fim (${track}, ${explain})`, async ({ page }) => {
    const problems: string[] = [];
    page.on("pageerror", (e) => problems.push(e.message));
    page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
    await page.goto(`/pt/design/lesson/${lesson.id}?track=${track}&explain=${explain}`);
    const done = await walkLesson(page, { onStep: async () => {
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, "rolagem horizontal").toBeLessThanOrEqual(0);
    } });
    expect(done.length).toBe(lesson.exercises.filter((e) => !e.variantOf && !e.drillFor).length);
    expect(problems).toEqual([]);
  });
}
