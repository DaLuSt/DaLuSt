import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
import type { AddressInfo } from 'node:net';
import { test } from '@playwright/test';

const types: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.webp': 'image/webp', '.svg': 'image/svg+xml' };

for (const cache of ['public, max-age=31536000, immutable', 'no-cache', '']) {
  for (const preload of [true, false]) {
    test(`font downloads, cache "${cache}", preload ${preload}`, async ({ page }) => {
      const hits: string[] = [];
      const server = createServer((request, response) => {
        let file = join('dist', new URL(request.url!, 'http://x').pathname);
        if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
        if (!existsSync(file)) return void response.writeHead(404).end();
        if (file.endsWith('.woff2')) hits.push(file.split('/').pop()!.slice(0, 9));
        let body: Buffer | string = readFileSync(file);
        if (file.endsWith('.html') && !preload) body = body.toString().replace(/<link rel="preload"[^>]*>/, '');
        const headers: Record<string, string> = { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' };
        if (cache && file.includes('_astro')) headers['Cache-Control'] = cache;
        response.writeHead(200, headers).end(body);
      });
      await new Promise<void>((resolve) => server.listen(0, resolve));
      const requests: string[] = [];
      page.on('request', (request) => request.url().endsWith('.woff2') && requests.push(request.url().split('/').pop()!.slice(0, 9)));
      const base = `http://localhost:${(server.address() as AddressInfo).port}`;
      await page.goto(`${base}/`, { waitUntil: 'networkidle' });
      console.log(`FONTS cache="${cache}" preload=${preload} first page: server ${hits.join(',')} | browser ${requests.join(',')}`);
      hits.length = 0;
      await page.goto(`${base}/about/`, { waitUntil: 'networkidle' });
      console.log(`FONTS cache="${cache}" preload=${preload} second page: server ${hits.join(',') || 'none'}`);
      server.close();
    });
  }
}
