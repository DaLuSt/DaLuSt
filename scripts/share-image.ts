/**
 * Draws the pictures that LinkedIn and others show with a link to the site: public/share.png for the site, and one in
 * public/share/ for each published project and article, for the page with words and for "Follow one law".
 * Run `npm run share-image` after a change to a title, the tagline, name, job title, colours or drawing, and commit the result.
 */
import { mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { strandPath } from '../src/components/home/strands.ts';
import { shareImage, site } from '../src/config/site.ts';
import { intro } from '../src/data/one-law.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const font = (name: string) =>
  readFileSync(`${root}node_modules/@fontsource-variable/${name}/files/${name}-latin-wght-normal.woff2`, 'base64');

/** The dark values from src/styles/global.css. */
const colors = { bg: '#101b2d', text: '#f5f3ee', soft: '#a9b3c1', accent: '#8fb0e3' };
const lines = ['#8fb0e3', '#668ccb', '#8995a5', '#c98a3b'];
const drawing = { width: 1200, height: 230, settleAt: 880, loops: 3.4 };

interface Picture {
  path: string;
  title: string;
  size: number;
  question?: string | undefined;
}

/** One field on one line, with or without quotes. */
const field = (file: string, name: string) => new RegExp(`^${name}: *(["']?)(.+)\\1$`, 'm').exec(file.split(/^---$/m)[1]!)?.[2];

function published(section: 'projects' | 'insights'): Picture[] {
  const folder = `${root}src/content/${section}/`;
  return readdirSync(folder)
    .filter((name) => name.endsWith('.md'))
    .flatMap((name) => {
      const file = readFileSync(folder + name, 'utf8');
      if (field(file, 'status') !== 'published' || field(file, 'visibility') !== 'public') return [];
      const title = field(file, 'title');
      if (!title) throw new Error(`${section}/${name}: cannot read the title`);
      return [{ path: `/share/${section}/${name.slice(0, -3)}.png`, title, size: 76, question: field(file, 'question') }];
    });
}

const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;');

const html = ({ title, size, question }: Picture) => `<!doctype html>
<style>
  @font-face { font-family: Manrope; font-weight: 200 800; src: url(data:font/woff2;base64,${font('manrope')}); }
  @font-face { font-family: Newsreader; font-weight: 200 800; src: url(data:font/woff2;base64,${font('newsreader')}); }
  * { margin: 0; }
  body { position: relative; width: 1200px; height: 630px; overflow: hidden; background: ${colors.bg}; color: ${colors.text}; font-family: Manrope; }
  .text { padding: 54px 72px 0; }
  h1 { font-size: ${size}px; font-weight: 700; line-height: 1.02; letter-spacing: -0.04em; word-spacing: 0.05em; text-wrap: balance; }
  .question { margin-top: 18px; color: ${colors.accent}; font: 400 42px/1.2 Newsreader; }
  .name { margin-top: 30px; font-size: 32px; font-weight: 700; }
  span { margin-left: 14px; color: ${colors.soft}; font-weight: 500; }
  svg { position: absolute; left: 0; bottom: 34px; overflow: visible; }
  path { fill: none; stroke-width: 4; stroke-linejoin: round; }
</style>
<div class="text">
  <h1>${escape(title)}</h1>
  ${question ? `<p class="question">${escape(question)}</p>` : ''}
  <p class="name">${site.name} <span>${site.jobTitle}</span></p>
</div>
<svg width="${drawing.width}" height="${drawing.height}">
  ${lines.map((color, i) => `<path d="${strandPath(i, lines.length, drawing)}" stroke="${color}" />`).join('')}
</svg>`;

const pictures: Picture[] = [
  { path: shareImage.path, title: site.tagline, size: 104 },
  { path: '/share/words.png', title: 'Words that mean two things', size: 76, question: 'Verified. In force. Signed. Zero. Up to date.' },
  { path: '/share/follow-one-law.png', title: 'Follow one law', size: 76, question: intro.question },
  ...published('projects'),
  ...published('insights'),
];
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_PATH;
const browser = await chromium.launch(executablePath ? { executablePath } : {});
rmSync(`${root}public/share`, { recursive: true, force: true });
for (const picture of pictures) {
  const page = await browser.newPage({
    viewport: { width: shareImage.width / 2, height: shareImage.height / 2 },
    deviceScaleFactor: 2,
  });
  await page.setContent(html(picture));
  await page.evaluate(() => document.fonts.ready);
  const bottom = await page.evaluate(() => document.querySelector('.text')!.getBoundingClientRect().bottom);
  if (bottom > 370) throw new Error(`"${picture.title}" is too long for the picture`);
  mkdirSync(dirname(`${root}public${picture.path}`), { recursive: true });
  await page.screenshot({ path: `${root}public${picture.path}` });
  await page.close();
}
await browser.close();
