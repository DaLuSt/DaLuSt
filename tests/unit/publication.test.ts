import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { shareImage } from '../../src/config/site';

/** Builds the site with fixtures and searches every generated file, names included. */
const work = mkdtempSync(join(tmpdir(), 'dalust-'));
const dist = join(work, 'dist');
let output = '';
let files: string[] = [];

beforeAll(() => {
  execFileSync('npx', ['astro', 'build', '--outDir', dist], {
    env: {
      ...process.env,
      NODE_ENV: 'production',
      CONTENT_ROOT: './tests/fixtures/content',
      ASTRO_CACHE_DIR: join(work, 'cache'),
      SITE_URL: 'https://example.com',
    },
    stdio: 'pipe',
  });
  files = readdirSync(dist, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name));
  output = files.map((file) => `${file}\n${readFileSync(file, 'latin1')}`).join('\n');
});
afterAll(() => rmSync(work, { recursive: true, force: true }));

/** A PNG file gives its width and height at these positions. */
const size = (file: string) => {
  const png = readFileSync(file);
  return [png.readUInt32BE(16), png.readUInt32BE(20)];
};

it('publishes public content', () => {
  expect(output).toContain('VISIBLE-PROJECT');
  expect(output).toContain('VISIBLE-JOB');
  expect(output).toContain('VISIBLE-SKILLS');
  expect(output).toContain('VISIBLE-ARTICLE');
  expect(output).toContain('VISIBLE-POST');
});
it('leaves no trace of draft, archived or private content', () => {
  expect(output).not.toMatch(/SECRET-/);
  expect(output).not.toMatch(/hidden-(draft|archived|private)/);
});
it('makes a page for the public project only', () => {
  expect(readdirSync(join(dist, 'projects')).sort()).toEqual(['index.html', 'visible']);
});
it('makes a page and a feed item for the public article only', () => {
  expect(readdirSync(join(dist, 'insights')).sort()).toEqual(['index.html', 'visible']);
  const feed = readFileSync(join(dist, 'rss.xml'), 'utf8');
  expect(feed.match(/<item>/g)).toHaveLength(1);
  expect(feed).toContain('<link>https://example.com/insights/visible/</link>');
  expect(feed).toContain('<title>VISIBLE-ARTICLE &#60;b&#62;&#38;</title>');
});
it('makes a page for the public posts only', () => {
  expect(readdirSync(join(dist, 'posts')).sort()).toEqual(['index.html', 'visible', 'visible-about-hidden-project']);
});
it('lets visitors search public articles and posts only', () => {
  const found = JSON.parse(readFileSync(join(dist, 'search.json'), 'utf8')) as Record<string, string>;
  expect(Object.keys(found).sort()).toEqual(['/insights/visible/', '/posts/visible-about-hidden-project/', '/posts/visible/']);
  expect(found['/insights/visible/']).toBe('visible article body');
});
it('has a filter button for public projects only', () => {
  const html = readFileSync(join(dist, 'posts', 'index.html'), 'utf8');
  expect([...html.matchAll(/data-category="([^"]*)"/g)].map(([, name]) => name)).toEqual(['VISIBLE-PROJECT']);
});
it('links an article to public projects only', () => {
  const html = readFileSync(join(dist, 'insights', 'visible', 'index.html'), 'utf8');
  expect([...html.matchAll(/href="(\/projects\/[^"]+)"/g)].map(([, href]) => href)).toEqual(['/projects/visible/']);
});
it('links experience and skills to public pages only', () => {
  const html = readFileSync(join(dist, 'experience', 'index.html'), 'utf8');
  const timeline = html.slice(html.indexOf('id="timeline"'), html.indexOf('id="skills"'));
  const skills = html.slice(html.indexOf('id="skills"'), html.indexOf('</section>', html.indexOf('id="skills"')));
  const links = (part: string) => [...part.matchAll(/href="(\/[^"]+)"/g)].map(([, href]) => href);
  expect(links(timeline)).toEqual(['/projects/visible/']);
  expect(links(skills)).toEqual(['/projects/visible/', '/insights/visible/', '/experience/#visible']);
});
it('opens a skill only if there is something public to show', () => {
  const html = readFileSync(join(dist, 'experience', 'index.html'), 'utf8');
  expect(html.match(/<details/g)).toHaveLength(1);
  expect(html).toContain('VISIBLE-SENTENCE');
  expect(html).toContain('VISIBLE-WITHOUT-PROOF');
});
it('can show every page before the rest of an update has arrived', () => {
  expect(output).not.toMatch(/<link[^>]+rel="?stylesheet/);
  const seconds = [...readFileSync(join(dist, '_headers'), 'utf8').matchAll(/max-age=(\d+)/g)].map(([, value]) => Number(value));
  expect(Math.max(...seconds)).toBeLessThanOrEqual(3600);
});
it('draws one line per public featured project', () => {
  const html = readFileSync(join(dist, 'index.html'), 'utf8');
  // Once for wide screens and once for narrow ones.
  expect(html.match(/<path /g)).toHaveLength(2);
});
it('adds a canonical URL and a sitemap when the address is known', () => {
  expect(output).toContain('<link rel="canonical" href="https://example.com/">');
  expect(files.some((file) => file.endsWith('sitemap-index.xml'))).toBe(true);
});
it('shows the preview image with shared links', () => {
  for (const page of ['index.html', join('experience', 'index.html'), join('projects', 'visible', 'index.html')]) {
    expect(readFileSync(join(dist, page), 'utf8')).toContain(`<meta property="og:image" content="https://example.com${shareImage.path}">`);
  }
  expect(readFileSync(join(dist, 'index.html'), 'utf8')).toContain(`<meta property="og:image:alt" content="${shareImage.alt}">`);
  expect(size(join(dist, shareImage.path))).toEqual([shareImage.width, shareImage.height]);
});
it.each(['projects', 'insights'])('has a preview image for each of the published %s', (section) => {
  const names = readdirSync(join('src/content', section)).filter((name) => name.endsWith('.md'));
  const live = names.filter((name) => /^status: published$/m.test(readFileSync(join('src/content', section, name), 'utf8')));
  expect(live.length).toBeGreaterThan(0);
  // Exactly these, so that a withdrawn page leaves no picture behind. Not equal? Run `npm run share-image`.
  expect(readdirSync(join('public/share', section)).sort()).toEqual(live.map((name) => name.replace(/md$/, 'png')).sort());
  for (const name of live) {
    expect(size(join('public/share', section, name.replace(/md$/, 'png')))).toEqual([shareImage.width, shareImage.height]);
  }
});
