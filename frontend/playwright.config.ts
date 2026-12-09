import { defineConfig, devices } from '@playwright/test';

const PORT = 5174;

/**
 * Browser tests against the Vite dev server. The backend is never started:
 * every /api call is answered by e2e/mockApi.ts, and Google Maps requests are
 * blocked, so the tests need no database, keys or network.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
    // Dates in the UI are formatted in the browser's time zone.
    timezoneId: 'Asia/Taipei',
    locale: 'en-US',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    // --mode e2e loads .env.e2e, which overrides any developer .env values.
    command: `npm run dev -- --mode e2e --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
