import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

// Mesmas variáveis que o app usa, para os testes saberem se o Supabase está configurado.
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

const PORT = 3100;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  reporter: "list",
  // Navegador de teste em português (o Kotono escolhe o idioma pelo navegador).
  use: { baseURL: `http://localhost:${PORT}`, locale: "pt-BR" },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: `npm run build && npm run start -- --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 400_000,
  },
});
