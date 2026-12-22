import { mkdirSync } from "node:fs";
import { test, type Page } from "@playwright/test";

/**
 * Tour de capturas de tela de cada parte do site (não é teste). Uso: TOUR=1 npx playwright test tour --project=setup --project=chromium
 * Precisa da conta de teste (o setup apaga o progresso dela antes).
 */
test.skip(!process.env.TOUR || !process.env.E2E_USER_EMAIL, "só com TOUR=1 e conta de teste");
test.describe.configure({ mode: "serial" });
test.setTimeout(240_000);

const DIR = "screenshots";
mkdirSync(DIR, { recursive: true });
let n = 0;
async function shot(page: Page, name: string, fullPage = true) {
  n += 1;
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${DIR}/${String(n).padStart(2, "0")}-${name}.png`, fullPage });
}

async function answerAndContinue(page: Page) {
  const skip = page.getByRole("button", { name: /Pular \(sem áudio\)|Skip \(no audio\)/ });
  if (await skip.isVisible()) return skip.click();
  const left = page.getByRole("list", { name: /Coluna da esquerda/ });
  if (await left.isVisible()) {
    const lefts = left.getByRole("button");
    const rights = page.getByRole("list", { name: /Coluna da direita/ }).getByRole("button");
    for (let i = 0; i < (await lefts.count()); i++) {
      await lefts.nth(i).click();
      await rights.nth(i).click();
    }
  } else if (await page.locator("#target-answer").isVisible()) {
    await page.locator("#target-answer").pressSequentially("e");
  } else if ((await page.getByRole("radio").count()) > 0) {
    await page.getByRole("radio").first().click();
  }
  await page.getByRole("button", { name: "Verificar" }).click();
  await page.getByRole("button", { name: "Continuar" }).last().click();
}

test.use({ storageState: "tests/e2e/.auth/learner.json" });

test("tour", async ({ page, browser }) => {
  // Público
  const anon = await browser.newContext({ locale: "pt-BR" });
  const ap = await anon.newPage();
  await ap.goto("/pt");
  await shot(ap, "inicio");
  await ap.goto("/pt/login");
  await shot(ap, "login");
  await ap.goto("/en");
  await shot(ap, "inicio-ingles");
  await anon.close();

  // Onboarding
  await page.goto("/pt/onboarding");
  await shot(page, "onboarding-idioma", false);
  await page.getByRole("radio", { name: /Japonês/ }).click();
  await page.getByRole("button", { name: "Continuar" }).click();
  await shot(page, "onboarding-explicacoes", false);
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.getByRole("radio", { name: "Viajar" }).click();
  await shot(page, "onboarding-objetivo", false);
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Continuar" }).click();
  await page.getByRole("button", { name: "Começar a estudar" }).click();
  await page.waitForURL(/dashboard/);
  await shot(page, "painel-hoje-inicio");

  // Trilha
  await page.goto("/pt/learn");
  await shot(page, "trilha");

  // Aula 1.1 inteira
  await page.goto("/pt/learn/ja.l1.u1.1");
  await shot(page, "aula-apresentacao", false);
  let shotExercise = false;
  let shotFeedback = false;
  for (let step = 0; step < 40; step++) {
    if (await page.getByRole("heading", { name: "Aula concluída" }).isVisible()) break;
    if (await page.getByRole("button", { name: "Verificar" }).isVisible()) {
      if (!shotExercise) {
        await shot(page, "aula-exercicio", false);
        shotExercise = true;
      }
      if (!shotFeedback && (await page.getByRole("radio").count()) > 0 && !(await page.getByRole("list", { name: /Coluna/ }).isVisible())) {
        await page.getByRole("radio").first().click();
        await page.getByRole("button", { name: "Verificar" }).click();
        await page.getByText(/Muito bem!|Ainda não\./).first().waitFor();
        await shot(page, "aula-correcao", false);
        shotFeedback = true;
        await page.getByRole("button", { name: "Continuar" }).last().click();
        continue;
      }
      await answerAndContinue(page);
    } else {
      const finish = page.getByRole("button", { name: /^(Continuar|Concluir aula)$/ }).first();
      if (await finish.isVisible()) await finish.click();
      else await page.waitForTimeout(1000);
    }
    await page.waitForTimeout(300);
  }
  await shot(page, "aula-concluida");

  // Revisão, vocabulário, escrita, conta, painel
  await page.goto("/pt/review");
  await shot(page, "revisao", false);
  await page.goto("/pt/learn/notes");
  await shot(page, "caderno");
  await page.goto("/pt/vocab");
  await shot(page, "vocabulario");
  await page.goto("/pt/writing");
  await shot(page, "escrita");
  await page.goto("/pt/account");
  await shot(page, "conta");
  await page.goto("/pt/dashboard");
  await shot(page, "painel-hoje-depois-da-aula");

  // Inglês, tema escuro e celular
  await page.goto("/en/dashboard");
  await shot(page, "painel-ingles");
  await page.evaluate(() => localStorage.setItem("kotono-theme", "dark"));
  await page.goto("/pt/dashboard");
  await shot(page, "painel-tema-escuro");
  await page.goto("/pt/learn/ja.l1.u1.2");
  await shot(page, "aula-tema-escuro", false);
  await page.evaluate(() => localStorage.removeItem("kotono-theme"));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/pt/dashboard");
  await shot(page, "celular-painel", false);
  await page.goto("/pt/learn/ja.l1.u1.2");
  await shot(page, "celular-aula", false);
});
