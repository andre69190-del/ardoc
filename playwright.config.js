import { defineConfig, devices } from '@playwright/test';

/**
 * ARDOC – E2E-Tests (Playwright).
 * Startet einen Produktions-Preview-Server und prüft die Kernabläufe.
 * Ausführen:  npm run e2e   (vorher einmal: npx playwright install chromium)
 */
export default defineConfig({
  testDir: './e2e',
  timeout: 45000,
  expect: { timeout: 10000 },
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4173',
    headless: true,
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'npm run build && npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173',
    timeout: 120000,
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
});
