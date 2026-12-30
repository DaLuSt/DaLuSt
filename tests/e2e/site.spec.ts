import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const pages = ['/', '/about/', '/experience/', '/projects/', '/projects/vision-zero-monitor/', '/projects/architecture-knowledge-graph/', '/insights/', '/insights/start-date-of-a-law/', '/insights/what-counts-as-verified/', '/insights/missing-road-safety-data/', '/insights/advice-that-shows-its-reasons/', '/posts/', '/posts/an-adequacy-decision-is-a-record-with-a-review-clock/', '/words/', '/follow-one-law/', '/privacy/', '/does-not-exist'];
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

for (const path of ['/', '/projects/', '/projects/architecture-knowledge-graph/', '/insights/', '/insights/start-date-of-a-law/', '/posts/', '/posts/an-adequacy-decision-is-a-record-with-a-review-clock/', '/words/', '/follow-one-law/']) {
  test(`${path} stays in place while it loads on a phone`, async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Only Chromium can measure this');
    await page.setViewportSize({ width: 412, height: 823 });
    const client = await page.context().newCDPSession(page);
    await client.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 200_000, uploadThroughput: 90_000 });
    await page.goto(path, { waitUntil: 'networkidle' });
    const shift = await page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          let total = 0;
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) total += (entry as PerformanceEntry & { value: number }).value;
          }).observe({ type: 'layout-shift', buffered: true });
          setTimeout(() => resolve(total), 300);
        }),
    );
    expect(shift).toBeLessThan(0.05);
  });

  test(`${path} fits a narrow screen with extra letter and word spacing`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(path);
    await page.addStyleTag({ content: '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }' });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
}

for (const [path, label, value] of [
  ['/projects/', 'Projects', 'page'],
  ['/projects/lexscope/', 'Projects', 'true'],
  ['/insights/', 'Insights', 'page'],
  ['/insights/start-date-of-a-law/', 'Insights', 'true'],
  ['/posts/', 'Insights', 'true'],
  ['/posts/core-important-other/', 'Insights', 'true'],
  ['/words/', 'Insights', 'true'],
  ['/follow-one-law/', 'Projects', 'true'],
  ['/experience/', 'Experience', 'page'],
  ['/about/', 'About', 'page'],
  ['/', undefined, undefined],
  ['/privacy/', undefined, undefined],
] as const) {
  test(`${path}: the menu marks ${label ?? 'nothing'}`, async ({ page }) => {
    await page.goto(path);
    const marked = page.getByRole('navigation', { name: 'Main' }).locator('[aria-current]');
    await expect(marked).toHaveCount(label ? 1 : 0);
    if (!label) return;
    await expect(marked).toHaveText(label);
    await expect(marked).toHaveAttribute('aria-current', value);
    // Visible without relying on colour.
    await expect(marked).toHaveCSS('text-decoration-line', 'underline');
  });
}

test('every internal link on every page has a target', async ({ page, request }) => {
  const queue = ['/'];
  const seen = new Set<string>(queue);
  for (let path = queue.shift(); path; path = queue.shift()) {
    await page.goto(path);
    const links = await page.locator('a[href^="/"], a[href^="#"]').evaluateAll((all) => all.map((a) => a.getAttribute('href')!));
    for (const link of new Set(links)) {
      const [target, hash] = link.split('#');
      if (target && !seen.has(target)) {
        expect((await request.get(target)).status(), `${link} on ${path}`).toBe(200);
        seen.add(target);
        queue.push(target);
      }
      if (hash && (!target || target === path)) await expect(page.locator(`[id="${hash}"]`), `${link} on ${path}`).toHaveCount(1);
    }
  }
  expect(seen.size).toBeGreaterThanOrEqual(6);
});

test('an article or post and the page of its project link to each other', async ({ page }) => {
  for (const path of ['/insights/start-date-of-a-law/', '/posts/core-important-other/']) {
    await page.goto(path);
    await page.getByRole('main').locator('a[href="/projects/data-initiatives-atlas/"]').click();
    await expect(page.locator('h1')).toHaveText('Data Initiatives Atlas');
  }
  await expect(page.locator('main a[href="/insights/start-date-of-a-law/"]')).toHaveCount(1);
  // Only the latest three posts, with a link to the rest.
  await expect(page.locator('main a[href^="/posts/"]:not([href="/posts/"])')).toHaveCount(3);
  await expect(page.locator('main a[href="/posts/"]')).toHaveCount(1);
});

// VoiceOver in Safari needs the role for a list without bullets. No browser shows that in a test, so this checks the rule itself.
test('every list without bullets says that it is a list', async ({ page }) => {
  let lists = 0;
  for (const path of [...pages, '/projects/data-initiatives-atlas/', '/projects/lexscope/', '/posts/do-not-copy-query/']) {
    await page.goto(path);
    const [total, without] = await page.locator('ul, ol').evaluateAll((all) => [
      all.length,
      all.filter((list) => getComputedStyle(list).listStyleType === 'none' && list.getAttribute('role') !== 'list').map((list) => list.outerHTML.slice(0, 120)),
    ] as const);
    expect(without, path).toEqual([]);
    lists += total;
  }
  expect(lists).toBeGreaterThan(pages.length * 2);
});

test('every page has its own title and description', async ({ page }) => {
  await page.goto('/projects/');
  const projects = await page.locator('[data-filter-list] h3 a').evaluateAll((all) => all.map((a) => a.getAttribute('href')!));
  const titles = new Set<string>();
  const descriptions = new Set<string | null>();
  const paths = ['/', '/about/', '/experience/', '/insights/', '/insights/start-date-of-a-law/', '/insights/what-counts-as-verified/', '/insights/missing-road-safety-data/', '/insights/advice-that-shows-its-reasons/', '/posts/', '/posts/core-important-other/', '/words/', '/follow-one-law/', '/privacy/', '/projects/', ...projects];
  for (const path of paths) {
    await page.goto(path);
    titles.add(await page.title());
    descriptions.add(await page.locator('meta[name="description"]').getAttribute('content'));
    await expect(page.locator('h1')).toHaveCount(1);
  }
  expect(titles.size).toBe(paths.length);
  expect(descriptions.size).toBe(paths.length);
});

test('every project image loads when the visitor scrolls to it', async ({ page }) => {
  await page.goto('/projects/');
  const images = page.locator('main img');
  expect(await images.count()).toBeGreaterThan(0);
  for (const image of await images.all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth)).toBeGreaterThan(0);
  }
});

for (const [path, noun, category] of [
  ['/projects/', 'projects', 'Regulation'],
  ['/insights/', 'articles', 'AI agents'],
  ['/posts/', 'short posts', 'Vision Zero Monitor'],
] as const) {
  test(`${path}: the filter shows matching ${noun} and can be undone`, async ({ page }) => {
    await page.goto(path);
    const items = page.locator('[data-filter-list] > li');
    const total = await items.count();
    const others = page.locator('main li:visible:not([data-filter-list] > li)');
    const before = await others.count();
    const button = page.getByRole('button', { name: category });
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    const shown = await items.filter({ visible: true }).evaluateAll((all) => all.map((item) => JSON.parse((item as HTMLElement).dataset['categories']!)));
    expect(shown.length).toBeGreaterThan(0);
    expect(shown.length).toBeLessThan(total);
    for (const categories of shown) expect(categories).toContain(category);
    await expect(page.getByRole('status')).toHaveText(`${shown.length} of ${total} ${noun} shown`);
    // Other lists on the page, such as the short posts, stay as they are.
    await expect(others).toHaveCount(before);
    await page.getByRole('button', { name: 'All', exact: true }).click();
    await expect(items.filter({ visible: true })).toHaveCount(total);
  });
}

test('the search bar looks through the whole text, works together with the filter, and sends nothing', async ({ page }) => {
  const urls: string[] = [];
  page.on('request', (request) => urls.push(request.url()));
  await page.goto('/insights/');
  const items = page.locator('[data-filter-list] > li').filter({ visible: true });
  const total = await items.count();
  const box = page.getByRole('searchbox', { name: 'Search the articles' });
  // Eurostat is only in the text of the article, not in its title or summary.
  await box.fill('EUROST');
  await expect(items).toHaveCount(1);
  await expect(items).toContainText('Why missing road safety data stays missing');
  await expect(page.getByRole('status')).toHaveText(`1 of ${total} articles shown`);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByRole('button', { name: 'AI agents' }).click();
  await expect(items).toHaveCount(0);
  await expect(page.getByRole('status')).toHaveText('No articles found');
  await page.getByRole('button', { name: 'All', exact: true }).click();
  await expect(items).toHaveCount(1);
  await box.fill('');
  await expect(items).toHaveCount(total);

  // The same words in the other list.
  await box.fill('GDPR & privacy');
  await page.getByRole('link', { name: 'Search the short posts instead' }).click();
  await expect(page.getByRole('searchbox', { name: 'Search the short posts' })).toHaveValue('GDPR & privacy');
  // The statistics on the real site read the address when the page has loaded.
  await expect(page).toHaveURL(/\/posts\/$/);
  expect(urls.some((url) => url.endsWith('/search.json'))).toBe(true);
  expect(urls.filter((url) => /eurost|gdpr/i.test(url.split('#')[0]!))).toEqual([]);
});

test('the search bar still finds titles when the full texts do not load', async ({ page }) => {
  await page.route('**/search.json', (route) => route.abort());
  await page.goto('/posts/');
  await page.getByRole('searchbox').fill('retire law');
  const items = page.locator('[data-filter-list] > li').filter({ visible: true });
  await expect(items).toHaveCount(1);
  await expect(items).toContainText('How to retire a law that others keep citing');
});

test('every filter button leads to at least one item', async ({ page }) => {
  for (const path of ['/projects/', '/insights/', '/posts/']) {
    await page.goto(path);
    for (const button of await page.locator('#category-filter button').all()) {
      await button.click();
      expect(await page.locator('[data-filter-list] > li:visible').count(), `${await button.textContent()} on ${path}`).toBeGreaterThan(0);
    }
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

test('a browser that does not know light-dark() gets a readable light theme', async ({ page }) => {
  // The styles are in the page itself.
  await page.route('**/*', async (route) => {
    if (route.request().resourceType() !== 'document') return route.continue();
    const response = await route.fetch();
    const body = await response.text();
    expect(body).toContain('light-dark(');
    await route.fulfill({ response, body: body.replaceAll('light-dark(', 'unknown(') });
  });
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  for (const path of ['/', '/about/', '/projects/architecture-knowledge-graph/']) {
    await page.goto(path);
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(245, 243, 238)');
    const bands = await page.locator('.bg-band').evaluateAll((all) => all.map((band) => getComputedStyle(band).backgroundColor));
    expect(bands).toEqual(path.startsWith('/projects/') ? [] : ['rgb(16, 27, 45)']);
    await expect(page.locator('#theme-toggle')).toBeHidden();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  }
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
  // Different files: WebKit asks the test server twice for the preloaded font, but not a server that caches like the real one.
  expect(new Set(urls.filter((url) => url.endsWith('.woff2'))).size).toBe(2);
  expect(urls.filter((url) => !url.startsWith(baseURL!))).toEqual([]);
});

test('the page works without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Turning Complexity into Clarity.');
  await expect(page.locator('#theme-toggle')).toBeHidden();
  await expect(page.getByText('Untangle it yourself')).toBeHidden();
  for (const path of ['/projects/', '/insights/', '/posts/']) {
    await page.goto(path);
    await expect(page.locator('#category-filter')).toBeHidden();
    await expect(page.locator('[data-filter-list] > li').first()).toBeVisible();
  }
  await context.close();
});

test('a build without a public address asks search engines to stay away', async ({ page, request }) => {
  test.skip(!!process.env.SITE_URL, 'This build has a public address');
  await page.goto('/');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  expect(await (await request.get('/robots.txt')).text()).toContain('Disallow: /');
});

test('the decision to try drops options, gives advice and shows what would change it', async ({ page }) => {
  await page.goto('/projects/architecture-knowledge-graph/');
  const section = page.locator('#try-a-decision');
  const questions = section.getByRole('group');
  const answer = (index: number, name: 'yes' | 'no') => questions.nth(index).getByRole('radio', { name }).check();
  await expect(questions).toHaveCount(1);
  await answer(0, 'yes');
  await expect(questions).toHaveCount(2);
  await expect(section.getByRole('heading', { name: 'Still possible: 7 of 8' })).toBeVisible();
  await answer(1, 'yes');
  await expect(section.getByRole('status')).toHaveText('The advice: Keep both what was true and what you knew');
  await expect(section.getByRole('link', { name: 'Bitemporal Data Model' })).toBeVisible();
  await expect(section.locator('[data-changes] li')).toHaveCount(2);
  expect((await new AxeBuilder({ page }).include('#try-a-decision').analyze()).violations).toEqual([]);

  // Another first answer changes the advice and takes the second question away.
  await answer(0, 'no');
  await expect(questions).toHaveCount(1);
  await expect(section.getByRole('heading', { name: 'Keep only the current state' })).toBeVisible();
  await section.getByRole('button', { name: 'Start again' }).click();
  await expect(section.getByRole('heading', { name: 'Still possible: 8 of 8' })).toBeVisible();
  await expect(questions.first().getByRole('radio', { name: 'yes' })).toBeFocused();
});

test('a project page says when the project was last worked on, and links to its latest release', async ({ page }) => {
  await page.goto('/projects/vision-zero-monitor/');
  const figures = page.locator('[data-figures]');
  await expect(figures).toContainText(/own data of \d+ \w+ \d{4}\. Worked on as recently as \d+ \w+ \d{4}\. Latest release: .+, \d+ \w+ \d{4}\./);
  await expect(figures.getByRole('link')).toHaveAttribute('href', /^https:\/\/github\.com\/DaLuSt\/Vision-Zero-Monitor\/releases\//);
});

test('visitors can pull the opening drawing straight, with the slider or by dragging, and then see the questions', async ({ page }) => {
  await page.goto('/');
  const slider = page.getByRole('slider', { name: 'Untangle it yourself' });
  const question = page.locator('.picture p').first();
  const line = page.locator('.picture svg').filter({ visible: true }).locator('path').first();
  const tangled = await line.getAttribute('d');
  await expect(question).toHaveCSS('opacity', '0');

  await slider.focus();
  await page.keyboard.press('End');
  await expect(slider).toHaveAttribute('aria-valuetext', 'Untangled');
  await expect(question).toHaveCSS('opacity', '1');
  await expect(line).not.toHaveAttribute('d', tangled!);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.keyboard.press('Home');
  await expect(line).toHaveAttribute('d', tangled!);

  const box = (await page.locator('.picture').boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.9, box.y + box.height / 2, { steps: 5 });
  await page.mouse.up();
  await expect(slider).toHaveValue('100');
  await expect(question).toHaveCSS('opacity', '1');
  // After letting go, moving the mouse changes nothing.
  await page.mouse.move(box.x + box.width * 0.2, box.y + box.height / 2);
  await expect(slider).toHaveValue('100');
});

test('a skill opens to show where it was used, and every link there works', async ({ page, request }) => {
  await page.goto('/experience/');
  const skills = page.locator('#skills');
  const skill = skills.locator('details', { hasText: 'Data quality' });
  await expect(skill.getByRole('link', { name: 'LexScope' })).toBeHidden();
  await skill.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(skill.getByRole('link', { name: 'LexScope' })).toBeVisible();
  await skills.locator('details').evaluateAll((all) => all.forEach((item) => item.setAttribute('open', '')));
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  const links = await skills.locator('details a').evaluateAll((all) => [...new Set(all.map((link) => link.getAttribute('href')!))]);
  expect(links.length).toBeGreaterThan(10);
  for (const link of links) {
    const [path, id] = link.split('#');
    expect((await request.get(path!)).status(), link).toBe(200);
    if (id) await expect(page.locator(`[id="${id}"]`), link).toHaveCount(1);
  }
});

test('every project page tells one mistake and what changed because of it', async ({ page }) => {
  await page.goto('/projects/');
  const links = await page.locator('main a[href^="/projects/"]').evaluateAll((all) => [...new Set(all.map((link) => link.getAttribute('href')!))]);
  expect(links.length).toBeGreaterThan(3);
  for (const link of links) {
    await page.goto(link);
    await expect(page.getByRole('heading', { name: 'What I got wrong' }), link).toHaveCount(1);
    await expect(page.getByText('What changed:'), link).toHaveCount(1);
  }
});

test('a visitor guesses, then sees the answer and its source, and gets the next question', async ({ page }) => {
  await page.goto('/');
  const block = page.locator('#guess');
  await expect(block.getByRole('heading', { level: 3 })).toHaveCount(1);
  await expect(block.getByRole('link')).toHaveCount(0);

  await block.getByRole('button', { name: 'By 41%' }).click();
  await expect(block.getByRole('status')).toHaveText('Not by 41%, but by 64%.');
  await expect(block.getByRole('link', { name: 'Eurostat' })).toBeVisible();
  // The first guess counts.
  await block.getByRole('button', { name: 'By 18%' }).click({ force: true });
  await expect(block.getByRole('status')).toHaveText('Not by 41%, but by 64%.');
  expect((await new AxeBuilder({ page }).include('#guess').analyze()).violations).toEqual([]);

  await block.getByRole('button', { name: 'Next question' }).press('Enter');
  await expect(block.getByRole('heading', { level: 3 })).toHaveText(/GDPR/);
  await expect(block.getByRole('heading', { level: 3 })).toBeFocused();
  await block.getByRole('button', { name: '2016' }).click();
  await expect(block.getByRole('status')).toHaveText('2016, that’s right.');
  await expect(block.getByRole('button', { name: 'Next question' })).toHaveCount(0);
});

test('without JavaScript, every question opens to its answer', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  const block = page.locator('#guess');
  await expect(block.getByRole('heading', { level: 3 })).toHaveCount(2);
  await expect(block.getByRole('button')).toHaveCount(0);
  await block.getByText('Show the answer').first().click();
  await expect(block.getByText('By 64%', { exact: true }).last()).toBeVisible();
  await context.close();
});

test('each word on Insights leads to its own place on the page with words', async ({ page }) => {
  await page.goto('/insights/');
  const links = page.locator('main a[href^="/words/#"]');
  const count = await links.count();
  expect(count).toBeGreaterThan(0);
  await links.last().click();
  await expect(page).toHaveURL(/\/words\/#[a-z-]+$/);
  const id = new URL(page.url()).hash;
  await expect(page.locator(`${id} h2`)).toBeInViewport();
  await expect(page.locator('main section[id]')).toHaveCount(count);
});

for (const path of ['/', '/insights/start-date-of-a-law/']) {
  test(`${path} links to the page about one law`, async ({ page }) => {
    await page.goto(path);
    await page.locator('main').getByRole('link', { name: 'Follow one law' }).click();
    await expect(page).toHaveURL(/\/follow-one-law\/$/);
  });
}

test('the page of LexScope leads to one law, step by step', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/projects/lexscope/');
  await page.getByRole('link', { name: 'Follow one law' }).click();
  await expect(page).toHaveURL(/\/follow-one-law\/$/);
  const steps = page.locator('main ol > li');
  await expect(steps).toHaveCount(10);
  const colours = await steps.evaluateAll((all) => all.map((step) => getComputedStyle(step, '::before').backgroundColor));
  // Five steps before the deadline, five after it.
  expect(colours.map((colour) => colour === colours[0])).toEqual([...Array(5).fill(true), ...Array(5).fill(false)]);
  for (const step of await steps.all()) {
    await step.scrollIntoViewIfNeeded();
    await expect(step.getByRole('heading')).toBeInViewport();
    expect(await step.locator('a[href^="https://"]').count()).toBeGreaterThan(0);
  }
});

test('the line between the steps of the law grows with the scrolling, unless the visitor wants less motion', async ({ page }) => {
  const grown = () =>
    page.locator('main ol > li').nth(4).evaluate((step) => {
      const { transform } = getComputedStyle(step, '::after');
      return transform === 'none' ? 1 : new DOMMatrix(transform).d;
    });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/follow-one-law/');
  expect(await grown()).toBe(1);

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  // Browsers without this kind of animation show the whole line.
  const supported = await page.evaluate(() => CSS.supports('animation-timeline', 'view()'));
  await expect.poll(grown).toBe(supported ? 0 : 1);
  await page.locator('footer').scrollIntoViewIfNeeded();
  await expect.poll(grown).toBe(1);
});
