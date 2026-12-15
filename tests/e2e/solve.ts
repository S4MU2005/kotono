import { expect, type Page } from "@playwright/test";
import { toRomaji } from "wanakana";
import { courses } from "../../content";
import type { ExerciseDefinition } from "../../src/modules/content/schema";

const all = new Map(courses.flatMap((c) => c.units.flatMap((u) => u.lessons.flatMap((l) => l.exercises.map((e) => [e.id, e] as const)))));

const NAMES = {
  verify: /^(Verificar|Check)$/,
  next: /^(Continuar|Continue|Começar a Missão|Start the Mission)$/,
  finish: /^(Concluir aula|Finish lesson)$/,
};

/** Como um aluno digitaria: romaji, com hífen para o ー. */
const typed = (text: string) => text.replace(/[。？！、\s]/g, "").split("ー").map((part) => toRomaji(part)).join("-");

/** Responde o exercício da tela com o gabarito, usando só o que o aluno usa (cliques e teclado). */
export async function answerRight(page: Page, ex: ExerciseDefinition, explain = process.env.EXPLAIN) {
  const pick = (text: string) => page.locator("main [role=radio]").filter({ has: page.getByText(text, { exact: true }) }).or(page.locator("main [role=radio]").getByText(text, { exact: true })).first().click();
  const plain = (t: string | Record<string, string>) => (typeof t === "string" ? t : explain === "en" ? (t.en ?? t["pt-BR"]) : t["pt-BR"]);
  switch (ex.type) {
    case "multiple_choice":
    case "audio_to_text":
    case "character_recognition":
    case "register_choice":
      return pick(plain(ex.payload.options.find((o) => o.id === ex.answerKey.correct)!.text));
    case "fill_blank":
      if (ex.payload.options?.length) return pick(ex.answerKey.model);
      break;
    case "error_identification":
      return page.locator("main [role=radio]").nth(ex.answerKey.wrongIndex).click();
    case "match_pairs": {
      const lists = page.locator("main ul");
      for (const [l, r] of Object.entries(ex.answerKey.pairs)) {
        await lists.nth(0).getByRole("button").filter({ hasText: plain(ex.payload.left.find((x) => x.id === l)!.text) }).first().click();
        await lists.nth(1).getByRole("button").filter({ has: page.getByText(plain(ex.payload.right.find((x) => x.id === r)!.text), { exact: true }) }).click();
      }
      return;
    }
    case "word_order":
      for (const token of ex.answerKey.orders[0]) {
        await page.locator("main button:not([disabled])").filter({ hasText: new RegExp(`^${token.replace(/[.?]/g, "\\$&")}$`) }).last().click();
      }
      return;
    case "roleplay":
      for (const [turn, id] of Object.entries(ex.answerKey.correct)) {
        const t = ex.payload.turns[Number(turn)];
        if (t.speaker !== "learner") continue;
        const group = page.getByRole("radiogroup").nth(Object.keys(ex.answerKey.correct).indexOf(turn));
        await group.getByText(plain(t.options.find((o) => o.id === id)!.text), { exact: true }).click();
      }
      return;
  }
  const model = (ex.answerKey as { model: string }).model;
  const field = page.locator("#target-answer");
  if (ex.lang === "ja") await field.pressSequentially(typed(model));
  else await field.fill(model);
}

/** Faz a aula inteira e devolve os ids respondidos. Acerta tudo, menos os exercícios de registro quando `missRegister`. */
export async function walkLesson(page: Page, { missRegister = false, onStep, explain }: { missRegister?: boolean; onStep?: () => Promise<void>; explain?: "en" } = {}): Promise<string[]> {
  const done: string[] = [];
  for (let step = 0; step < 80; step++) {
    const section = page.locator('section[aria-labelledby^="prompt-"]');
    const verify = page.getByRole("button", { name: NAMES.verify });
    const go = page.getByRole("button", { name: NAMES.next });
    const finish = page.getByRole("button", { name: NAMES.finish });
    await expect(verify.or(go).or(finish).first()).toBeVisible();
    await onStep?.();
    if (await verify.isVisible()) {
      const id = (await section.getAttribute("aria-labelledby"))!.replace("prompt-", "");
      const ex = all.get(id);
      if (!ex) throw new Error(`exercício desconhecido: ${id}`);
      const miss = missRegister && ex.type === "register_choice";
      if (miss) await page.locator("main [role=radio]").filter({ hasNotText: (ex.payload.options as { id: string; text: string }[]).find((o) => o.id === ex.answerKey.correct)!.text }).first().click();
      else await answerRight(page, ex, explain ?? process.env.EXPLAIN);
      await expect(verify, id).toBeEnabled();
      await verify.click();
      await expect(page.getByText(miss ? /^Ainda não\.$/ : /^✓ /), `${id}: correção inesperada`).toBeVisible({ timeout: 15_000 });
      done.push(id);
      await go.click();
      await expect(page.locator(`[id="prompt-${id}"]`)).toHaveCount(0);
      continue;
    }
    if (await finish.isVisible()) {
      await finish.click();
      return done;
    }
    const before = await page.getByRole("progressbar").getAttribute("aria-valuenow");
    await go.click();
    await expect(page.getByRole("progressbar")).not.toHaveAttribute("aria-valuenow", before!);
  }
  throw new Error("a aula não terminou");
}
