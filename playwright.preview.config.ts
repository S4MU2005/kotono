import { defineConfig, devices } from "@playwright/test";

/**
 * Percorre aulas na pré-visualização de desenvolvimento, respondendo como um aluno (npm run test:lessons).
 * LESSONS filtra por início do id, ex.: LESSONS=ja.l1.u2. Não usa conta nem banco.
 */
export default defineConfig({
  testDir: "tests/preview",
  reporter: "list",
  workers: 3,
  fullyParallel: true,
  timeout: 180_000,
  use: { baseURL: "http://localhost:3000", locale: "pt-BR", ...devices["Pixel 7"] },
  webServer: { command: "npm run dev -- --port 3000", url: "http://localhost:3000/pt", reuseExistingServer: true, timeout: 120_000 },
});
