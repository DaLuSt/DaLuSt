import { devices, test } from '@playwright/test';

for (const [name, path] of [['home', '/'], ['about', '/about/'], ['graph', '/projects/architecture-knowledge-graph/'], ['vision', '/projects/vision-zero-monitor/'], ['experience', '/experience/']] as const) {
  test(`screenshots of ${name}`, async ({ browser, browserName }) => {
    const { viewport, userAgent } = devices['iPhone 14'];
    for (const [size, options] of [['phone', { viewport, userAgent, colorScheme: 'dark' }], ['desktop', { viewport: { width: 1280, height: 900 }, colorScheme: 'light' }]] as const) {
      const context = await browser.newContext({ ...options, reducedMotion: 'reduce', baseURL: 'http://localhost:4322' });
      const page = await context.newPage();
      await page.goto(path, { waitUntil: 'networkidle' });
      await page.screenshot({ path: `shots/${browserName}-${name}-${size}.png`, fullPage: true });
      await context.close();
    }
  });
}
