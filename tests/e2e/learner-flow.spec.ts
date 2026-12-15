import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { completeLessons, recordPast } from "./learner-account";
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

test("erros recorrentes: contraste antes da prática, progresso e superação na tela Você", async ({ page }) => {
  await completeLessons(["ja.l1.u1.5", "ja.l1.u1.6", "ja.l1.u1.7"]);
  // Superado: 3 erros e depois acertos em 3 dias diferentes. Em aberto: 3 erros recentes.
  await recordPast("ja.l1.u1.6.e3", [12, 11, 10], "negation.janai");
  await recordPast("ja.l1.u1.6.e3", [8, 6, 4]);
  await recordPast("ja.l1.u1.6.e22", [3, 2, 1], "particle.no_wa");
  // Erro do outro idioma: não pode aparecer no japonês.
  await recordPast("ko.l1.u1.6.e3", [3, 2, 1], "particle.eun_neun");

  await page.goto("/pt/account");
  const ja = page.getByRole("region", { name: "Japonês" });
  await expect(ja.getByText(/· superado/)).toHaveCount(1);
  // A Missão perfeita do teste anterior, hoje, já conta como um dia de acerto.
  await expect(ja.getByText("1 de 3 dias com acerto")).toHaveCount(1);
  await page.screenshot({ path: "test-results/voce.png", fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  await page.screenshot({ path: "test-results/voce-celular.png", fullPage: true });

  // Tempo por dia fica salvo.
  await ja.getByRole("radio", { name: /^20/ }).click();
  await expect(ja.getByText("Salvo.")).toBeVisible();
  await page.reload();
  await expect(ja.getByRole("radio", { name: /^20/ })).toBeChecked();

  // Exportação: só os dados do próprio aluno.
  const res = await page.request.get("/pt/account/export");
  expect(res.status()).toBe(200);
  const file = (await res.json()) as { data: Record<string, { user_id: string }[]> };
  expect(file.data.attempts.length).toBeGreaterThanOrEqual(12);
  expect(new Set(Object.values(file.data).flat().map((r) => r.user_id)).size).toBe(1);

  await ja.getByRole("link", { name: "Praticar agora" }).click();
  await expect(page.getByText(/わたしは せんせいです = eu sou professor/)).toBeVisible();
  await page.screenshot({ path: "test-results/treino-contraste.png", fullPage: true });
  await page.getByRole("button", { name: "Praticar" }).click();
  await expect(page.getByRole("button", { name: "Verificar" })).toBeVisible();
});

test("inglês: o painel e a conta aparecem em inglês para o mesmo aluno", async ({ page }) => {
  await page.goto("/en/dashboard");
  await expect(page.getByRole("heading", { name: "Today", level: 1 })).toBeVisible();
  await page.goto("/en/account");
  await expect(page.getByRole("heading", { name: "Explanation language" })).toBeVisible();
  await expect(page.getByRole("radiogroup", { name: /Track/ }).first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "You", level: 1 })).toBeVisible();
});

test("inglês, coreano, no celular: onboarding, aula, Missão, revisão e painel", async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en/dashboard");
  await page.getByRole("link", { name: "Also start Korean" }).click();
  await page.getByRole("radio", { name: /Korean/ }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("radio", { name: "English" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("radio", { name: "Understand anime, dramas, music" }).click();
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Start studying" }).click();
  await expect(page).toHaveURL(/\/en\/dashboard$/);

  // Aula da unidade 2 e a Missão dela.
  await completeLessons(["ko.l1.u1.7", ...[1, 3, 4, 5, 6, 7, 8].map((n) => `ko.l1.u2.${n}`)]);
  await page.goto("/en/learn/ko.l1.u2.2");
  await walkLesson(page, { explain: "en" });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.goto("/en/learn/ko.l1.u2.a");
  await walkLesson(page, { explain: "en" });
  await expect(page.getByRole("heading", { name: "Mission accomplished!" })).toBeVisible({ timeout: 20_000 });
});

test("telas do aluno: sem violações sérias de acessibilidade nem rolagem lateral no celular", async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ["/en/dashboard", "/en/learn", "/en/review", "/en/review?mode=practice", "/en/vocab", "/en/writing", "/en/account", "/pt/dashboard", "/pt/learn", "/pt/account"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.waitForLoadState("networkidle");
    await page.screenshot({ path: `test-results/tela${path.replace(/\W/g, "-")}.png`, fullPage: true });
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    const serious = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect.soft(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 4).join(" | ")}`), path).toEqual([]);
    expect.soft(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), path).toBeLessThanOrEqual(0);
  }
});
