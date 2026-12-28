import { test, expect } from "@playwright/test";
for (const width of [390, 1280]) {
  test(`practice survives reload at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 870 });
    await page.goto("/pt/practice");
    test.skip(
      page.url().includes("/login"),
      "Requires a local instance without Supabase or a signed-in session",
    );
    const button = (name: string) =>
      page.getByRole("button", { name, exact: true });
    await button("Conferir").click();
    await button("Salvar frase").click();
    await button("Bom").click();
    await expect(button("Mandarim")).toHaveAttribute("aria-pressed", "true");
    await page.reload();
    await expect(button("Mandarim")).toHaveAttribute("aria-pressed", "true");
    await button("Conferir").click();
    await page.locator("summary").click();
    await button("Ver traços").click();
    await button("Traçar").click();
    await expect(page.locator("details div svg path").first()).toBeAttached();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await button("Fácil").click();
    await expect(page.getByText("“chá”", { exact: true })).toBeVisible();
    await page.goto("/en/practice");
    await button("Check").click();
    await button("Show translation").click();
    await expect(page.getByText("I drink tea.", { exact: true })).toBeVisible();
  });
}
