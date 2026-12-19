import { defineConfig, devices } from "@playwright/test";

// E2E do export estático: serve out/ só sob /x/y/ (porta 3211; 3000 está ocupada).
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: "http://127.0.0.1:3211",
    // O Playwright emula tema claro por padrão (Livro: playwright-colorscheme-padrao-claro).
    colorScheme: "dark",
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"], colorScheme: "dark" } }],
  webServer: [
    {
      command: "node scripts/serve-out.mjs --base /x/y/ --port 3211 --csp --cors",
      url: "http://127.0.0.1:3211/x/y/",
      reuseExistingServer: false,
      timeout: 30_000,
    },
    {
      // Pacote da página do Claude (npm run package:claude) num subdiretório arbitrário.
      command:
        "node scripts/serve-out.mjs --root dist-claude --base /pagina/claude/ --port 3212 --csp --cors",
      url: "http://127.0.0.1:3212/pagina/claude/",
      reuseExistingServer: false,
      timeout: 30_000,
    },
  ],
});
