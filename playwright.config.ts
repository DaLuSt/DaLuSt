import { defineConfig } from '@playwright/test';

// BROWSER=firefox or BROWSER=webkit, the engine of Safari. CI runs all three.
const browserName = (process.env.BROWSER ?? 'chromium') as 'chromium' | 'firefox' | 'webkit';
const executablePath = browserName === 'chromium' && process.env.PLAYWRIGHT_CHROMIUM_PATH;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  use: {
    baseURL: 'http://localhost:4322',
    browserName,
    launchOptions: executablePath ? { executablePath } : {},
  },
  webServer: {
    // Tests the production build: run `npm run build` first.
    // Without --ignore-lock Astro moves to the background when an AI agent starts it, and Playwright loses the server.
    command: 'npm run preview -- --port 4322 --ignore-lock',
    url: 'http://localhost:4322',
    reuseExistingServer: false,
  },
});
