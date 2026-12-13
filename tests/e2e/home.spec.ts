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
