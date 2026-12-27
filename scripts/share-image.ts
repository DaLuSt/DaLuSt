/**
 * Draws public/share.png, the picture that LinkedIn and others show with a link to the site.
 * Run `npm run share-image` after a change to the tagline, name, job title, colours or drawing, and commit the result.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { strandPath } from '../src/components/home/strands.ts';
import { shareImage, site } from '../src/config/site.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const font = readFileSync(`${root}node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2`, 'base64');

/** The dark values from src/styles/global.css. */
const colors = { bg: '#101b2d', text: '#f5f3ee', soft: '#a9b3c1' };
const lines = ['#8fb0e3', '#668ccb', '#8995a5', '#c98a3b'];
const drawing = { width: 1200, height: 230, settleAt: 880, loops: 3.4 };

const html = `<!doctype html>
<style>
  @font-face { font-family: Manrope; font-weight: 200 800; src: url(data:font/woff2;base64,${font}); }
  * { margin: 0; }
  body { position: relative; width: 1200px; height: 630px; overflow: hidden; background: ${colors.bg}; color: ${colors.text}; font-family: Manrope; }
  .text { padding: 54px 72px 0; }
  h1 { font-size: 104px; font-weight: 700; line-height: 1; letter-spacing: -0.04em; word-spacing: 0.05em; text-wrap: balance; }
  p { margin-top: 30px; font-size: 32px; font-weight: 700; }
  span { margin-left: 14px; color: ${colors.soft}; font-weight: 500; }
  svg { position: absolute; left: 0; bottom: 34px; overflow: visible; }
  path { fill: none; stroke-width: 4; stroke-linejoin: round; }
</style>
<div class="text">
  <h1>${site.tagline}</h1>
  <p>${site.name} <span>${site.jobTitle}</span></p>
</div>
<svg width="${drawing.width}" height="${drawing.height}">
  ${lines.map((color, i) => `<path d="${strandPath(i, lines.length, drawing)}" stroke="${color}" />`).join('')}
</svg>`;

const executablePath = process.env.PLAYWRIGHT_CHROMIUM_PATH;
const browser = await chromium.launch(executablePath ? { executablePath } : {});
const page = await browser.newPage({
  viewport: { width: shareImage.width / 2, height: shareImage.height / 2 },
  deviceScaleFactor: 2,
});
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: `${root}public${shareImage.path}` });
await browser.close();
