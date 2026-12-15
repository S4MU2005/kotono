import { expect, test, type Page } from "@playwright/test";
import { completeLessons } from "./learner-account";
import { walkLesson } from "./solve";

/**
 * Fluxo completo com login (onboarding → aula → revisão → painel), em português e em inglês.
 * Roda só com a conta de teste configurada (ver tests/e2e/learner.setup.ts).
 */
const hasLearner = Boolean(process.env.E2E_USER_EMAIL && process.env.E2E_USER_PASSWORD);
test.skip(!hasLearner, "sem conta de teste (E2E_USER_EMAIL / E2E_USER_PASSWORD)");
test.use({ storageState: "tests/e2e/.auth/learner.json" });
// Um fluxo por vez: todos usam a mesma conta.
test.describe.configure({ mode: "serial" });

async function continueUntilExercise(page: Page) {
  for (let i = 0; i < 12; i++) {
    if (await page.getByRole("button", { name: /^(Verificar|Check)$/ }).isVisible()) return;
    await page.getByRole("button", { name: /^(Continuar|Continue)$/ }).click();
  }
  throw new Error("nenhum exercício apareceu");
}

test("português: onboarding, primeira aula, revisão e painel", async ({ page }) => {
  await page.goto("/pt/dashboard");
  await expect(page).toHaveURL(/\/pt\/onboarding$/);

  await page.getByRole("radio", { name: /Japonês/ }).click();
  await page.getByRole("button", { name: "Continuar" }).click(); // idioma das explicações
  await page.getByRole("radio", { name: "Português" }).click();
  await page.getByRole("button", { name: "Continuar" }).click(); // objetivo
  await page.getByRole("radio", { name: "Viajar" }).click();
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Continuar" }).click(); // motivações, tempo, nível
  await page.getByRole("button", { name: "Começar a estudar" }).click();
  await expect(page).toHaveURL(/\/pt\/dashboard$/);
  await expect(page.getByRole("heading", { name: "Hoje", level: 1 })).toBeVisible();

  await page.goto("/pt/learn/ja.l1.u1.1");
  await continueUntilExercise(page);
  await page.getByRole("radio").first().click();
  await page.getByRole("button", { name: "Verificar" }).click();
  await expect(page.getByText(/Muito bem!|Ainda não\./)).toBeVisible();

  await page.goto("/pt/review");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  await page.goto("/pt/dashboard");
  await expect(page.getByText("Sequência")).toBeVisible();
  await expect(page.getByRole("region", { name: "Sequência" })).toContainText(/1\s*dia seguido/);
});

test("Missão: abaixo de 70% numa habilidade, fica pendente sem bloquear a trilha", async ({ page }) => {
  test.setTimeout(240_000);
  await completeLessons(["ja.l1.u1.7"]);
  await page.goto("/pt/learn/ja.l1.u1.a");
  await page.screenshot({ path: "test-results/missao-abertura.png", fullPage: true });
  await walkLesson(page, { missRegister: true });
  await expect(page.getByRole("heading", { name: "Missão concluída, ainda sem o carimbo" })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole("region", { name: "Sua nota por habilidade" })).toContainText("50%");
  await page.waitForTimeout(800);
  await page.screenshot({ path: "test-results/missao-pendente.png", fullPage: true });
  await page.goto("/pt/learn");
  await expect(page.getByRole("link", { name: "Pendente · Refazer a Missão" })).toBeVisible();
});

test("Missão: com tudo certo, ganha o carimbo e as notas", async ({ page }) => {
  test.setTimeout(240_000);
  await completeLessons(["ja.l1.u1.7"]);

  await page.goto("/pt/learn/ja.l1.u1.a");
  await walkLesson(page);
  await expect(page.getByRole("heading", { name: "Missão cumprida!" })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText("Você ganhou o carimbo especial da unidade.")).toBeVisible();
  await expect(page.getByRole("region", { name: "Sua nota por habilidade" })).toContainText("✓ 100%");

  await page.waitForTimeout(800);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: "test-results/missao-cumprida.png", fullPage: true });
  await page.goto("/pt/learn");
  await expect(page.getByRole("link", { name: /Missão cumprida · Refazer/ })).toBeVisible();
});

test("inglês: o painel e a conta aparecem em inglês para o mesmo aluno", async ({ page }) => {
  await page.goto("/en/dashboard");
  await expect(page.getByRole("heading", { name: "Today", level: 1 })).toBeVisible();
  await page.goto("/en/account");
  await expect(page.getByRole("heading", { name: "Explanation language" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Track" })).toBeVisible();
});
