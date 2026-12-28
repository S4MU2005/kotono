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
    await expect(page.getByText("Mizu o kudasai.")).toBeVisible();
    await button("Salvar frase").click();
    await button("Bom").click();
    await expect(button("Mandarim")).toHaveAttribute("aria-pressed", "true");
    await page.reload();
    await expect(button("Mandarim")).toHaveAttribute("aria-pressed", "true");
    await button("Conferir").click();
    await expect(page.getByText("Qǐng gěi wǒ shuǐ.")).toBeVisible();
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
test("short session, retries, backup and lesson navigation", async ({
  page,
}) => {
  await page.goto("/pt/practice");
  test.skip(page.url().includes("/login"), "Needs a local session");
  const b = (name: string) => page.getByRole("button", { name, exact: true });
  await page.getByLabel("Sessão").selectOption("5");
  await page.getByLabel("Resposta opcional").fill("みず");
  await b("Conferir").click();
  await expect(
    page.getByText("Sua resposta coincide", { exact: false }),
  ).toBeVisible();
  await b("Difícil").click();
  await b("Conferir").click();
  await b("Bom").click();
  await expect(page.getByText("Sessão concluída")).toBeVisible();
  await b("Rever dificuldades").click();
  await expect(page.getByText("“água”")).toBeVisible();
  const download = page.waitForEvent("download");
  await b("Baixar cópia").click();
  const file = await download;
  await page.locator("input[type=file]").setInputFiles({
    name: "bad.json",
    mimeType: "application/json",
    buffer: Buffer.from("{}"),
  });
  await expect(page.getByText(/Arquivo inválido/).first()).toBeVisible();
  await page.locator("input[type=file]").setInputFiles(await file.path());
  await expect(page.getByText("Cópia mesclada.").first()).toBeVisible();
  await page.getByRole("combobox", { name: "Aula" }).selectOption("3");
  await expect(page.getByText("“estação de trem”")).toBeVisible();
  await b("Mandarim").click();
  await b("Conferir").click();
  await page.locator("details summary").click();
  await b("站").click();
  await b("Traçar").click();
  await expect(page.locator("details div svg path").first()).toBeAttached();
});
test("listen before reading, delayed reconstruction, and a real checkpoint", async ({
  page,
}) => {
  await page.goto("/pt/practice");
  test.skip(page.url().includes("/login"), "Requires a test session");
  const click = async (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await page.getByRole("combobox", { name: "Aula" }).selectOption("3");
  await click("Mandarim");
  await click("Escuta e fala");
  await expect(page.getByText("火车站在哪儿？", { exact: true })).toHaveCount(
    0,
  );
  await click("Mostrar frase");
  await expect(page.getByText("火车站在哪儿？", { exact: true })).toBeVisible();
  await click("Tradução");
  await page.locator("textarea").fill("Onde fica a estação?");
  await click("Comparar com o exemplo");
  await expect(
    page.getByText("Sua frase coincide com o exemplo."),
  ).toBeVisible();
  await click("Revisar em 24 horas");
  await expect(page.getByText("Revisão agendada para")).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Mandarim", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await click("Tradução");
  await expect(page.getByText("Revisão agendada para")).toBeVisible();
  await click("Treinar agora");
  await expect(page.getByText("火车站在哪儿？", { exact: true })).toHaveCount(
    0,
  );
  await page.locator("textarea").fill("火车站在哪儿");
  await click("Comparar com o exemplo");
  await expect(
    page.getByText("Sua frase coincide com o exemplo."),
  ).toBeVisible();
});
