import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const pages = ['/', '/does-not-exist'];
const widths = [390, 768, 1440];

for (const path of pages) {
  for (const colorScheme of ['light', 'dark'] as const) {
    for (const width of widths) {
      test(`${path} at ${width}px, ${colorScheme}: accessible and no sideways scrolling`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
        await page.goto(path);
        const results = await new AxeBuilder({ page }).analyze();
        expect(results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((n) => n.target) }))).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
      });
    }
  }
}

test('every internal link has a target', async ({ page, request }) => {
  await page.goto('/');
  const links = await page.locator('a[href^="/"], a[href^="#"]').evaluateAll((all) => all.map((a) => a.getAttribute('href')!));
  expect(links.length).toBeGreaterThan(5);
  for (const link of new Set(links)) {
    const [path, hash] = link.split('#');
    if (path) expect((await request.get(path)).status(), link).toBe(200);
    if (hash) await expect(page.locator(`[id="${hash}"]`), link).toHaveCount(1);
  }
});

test('the theme follows the system until the visitor chooses, and the choice is kept', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(await background()).toBe('rgb(16, 27, 45)');
  await page.getByRole('button', { name: 'Light theme' }).click();
  expect(await background()).toBe('rgb(245, 243, 238)');
  await page.reload();
  expect(await background()).toBe('rgb(245, 243, 238)');
  await expect(page.getByRole('button', { name: 'Dark theme' })).toBeVisible();
});

test('the first Tab reaches the skip link, which leads to the content', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
});

test('each featured project has one line, one label and one entry', async ({ page }) => {
  await page.goto('/');
  const labels = page.getByRole('list', { name: 'Featured projects' }).getByRole('listitem');
  const count = await labels.count();
  expect(count).toBeGreaterThan(0);
  await expect(page.locator('svg.wide path')).toHaveCount(count);
  await expect(page.locator('#projects article')).toHaveCount(count);
});

test('loads two font files, and nothing from other sites', async ({ page, baseURL }) => {
  const urls: string[] = [];
  page.on('request', (request) => urls.push(request.url()));
  await page.goto('/', { waitUntil: 'networkidle' });
  expect(urls.filter((url) => url.endsWith('.woff2'))).toHaveLength(2);
  expect(urls.filter((url) => !url.startsWith(baseURL!))).toEqual([]);
});

test('the page works without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Turning Complexity into Clarity.');
  await expect(page.locator('#theme-toggle')).toBeHidden();
  await context.close();
});

test('a build without a public address asks search engines to stay away', async ({ page, request }) => {
  test.skip(!!process.env.SITE_URL, 'This build has a public address');
  await page.goto('/');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  expect(await (await request.get('/robots.txt')).text()).toContain('Disallow: /');
});
