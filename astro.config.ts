import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Without SITE_URL there is no canonical URL or sitemap, and search engines are asked to stay away.
const site = process.env.SITE_URL;

export default defineConfig({
  ...(site ? { site } : {}),
  output: 'static',
  // The publication test builds a second set of content and needs its own cache.
  cacheDir: process.env.ASTRO_CACHE_DIR || './node_modules/.astro',
  integrations: site ? [sitemap()] : [],
  vite: { plugins: [tailwindcss()] },
});
