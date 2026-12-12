import { expect, test } from "@playwright/test";

test("sem sessão, o painel redireciona para o login", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("heading", { name: "Entrar no Kotono" })).toBeVisible();
});

test("sem sessão, a conta redireciona para o login", async ({ page }) => {
  await page.goto("/account");
  await expect(page).toHaveURL(/\/login$/);
});

test("sem Supabase configurado, o login explica o que falta", async ({ page }) => {
  test.skip(!!process.env.NEXT_PUBLIC_SUPABASE_URL, "ambiente com Supabase configurado");
  await page.goto("/login");
  await expect(page.getByText("Supabase não configurado")).toBeVisible();
});

test("link mágico inválido volta ao login com aviso", async ({ page }) => {
  await page.goto("/auth/callback?code=invalido");
  await expect(page).toHaveURL(/\/login\?error=link$/);
});

test("com Supabase configurado, o login valida o e-mail no servidor", async ({ page }) => {
  test.skip(!process.env.NEXT_PUBLIC_SUPABASE_URL, "Supabase não configurado");
  await page.goto("/login");
  await page.getByLabel("E-mail").fill("aluno@");
  await page.getByRole("button", { name: "Receber link de acesso" }).click();
  await expect(page.locator("#email-error")).toHaveText("Digite um e-mail válido.");
});

test("sem sessão, a trilha e as aulas redirecionam para o login", async ({ page }) => {
  await page.goto("/learn");
  await expect(page).toHaveURL(/\/login$/);
  await page.goto("/learn/ja.l1.u1.1");
  await expect(page).toHaveURL(/\/login$/);
});

test("sem sessão, as páginas novas da fase 3 redirecionam para o login", async ({ page }) => {
  for (const path of ["/onboarding", "/review", "/vocab", "/writing"]) {
    await page.goto(path);
    await expect(page, path).toHaveURL(/\/login$/);
  }
});
