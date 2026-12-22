import { expect, test } from "@playwright/test";

test("a home responde e declara pt-BR", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Kotono");
});

test("endereço sem idioma vai para /pt (navegador em português)", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/pt$/);
});

test.describe("navegador em inglês", () => {
  test.use({ locale: "en-US" });
  test("endereço sem idioma vai para /en e a página declara inglês", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/en$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  });
});

test.describe("interface em inglês", () => {
  test.use({ locale: "en-US" });
  test("login em inglês e protegido redireciona para /en/login", async ({ page }) => {
    await page.goto("/learn");
    await expect(page).toHaveURL(/\/en\/login$/);
    await expect(page.getByRole("heading", { name: "Sign in to Kotono" })).toBeVisible();
  });
  test("a página inicial em inglês não mostra textos em português", async ({ page }) => {
    await page.goto("/en");
    await expect(page.getByText("Don't just study a language. Live it.")).toBeVisible();
    const body = await page.locator("body").innerText();
    expect(body).not.toMatch(/Começar|Já tenho conta|conteúdo ainda/);
  });
});

test("o idioma escolhido fica lembrado: /en uma vez, depois / vai para /en", async ({ page }) => {
  await page.goto("/en");
  await page.goto("/");
  await expect(page).toHaveURL(/\/en$/);
});

test("página inexistente avisa e oferece o caminho de volta, no idioma da pessoa", async ({ page }) => {
  await page.goto("/en/nao-existe");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator('main a[href^="/en"]').first()).toBeVisible();
  await expect(page.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached();
});

test("as prévias de desenvolvimento não abrem no site publicado", async ({ page }) => {
  for (const path of ["design", "design/landing", "design/today", "design/study", "design/library", "design/onboarding", "design/lesson/ja.l1.u1.1"]) {
    await page.goto(`/pt/${path}`);
    await expect(page.locator('meta[name="robots"][content*="noindex"]').first(), path).toBeAttached();
  }
});
