import { defineConfig, devices } from '@playwright/test';

// The CI gate. `npx playwright test` starts the app with Vite, runs the journey in Chromium,
// and exits non-zero if any step fails, which is what stops the deploy job in CI.
// REGRESSION=true (see scripts/e2e-regression.mjs) starts the app with the deliberate bug switched on.
const PORT = 4179;

export default defineConfig({
  testDir: './e2e',
  timeout: 20_000,
  expect: { timeout: 4_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    actionTimeout: 4_000,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `npx vite --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    env: { VITE_REGRESSION: process.env.REGRESSION === 'true' ? 'true' : '' },
  },
});
