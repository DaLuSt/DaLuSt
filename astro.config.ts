import { satteri } from '@astrojs/markdown-satteri';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Without an address there is no canonical URL or sitemap, and search engines are asked to stay away.
// Cloudflare sets WORKERS_CI_BRANCH, so only its build of the main branch gets the real address.
const site = process.env.SITE_URL || (process.env.WORKERS_CI_BRANCH === 'main' ? 'https://dalust.me' : undefined);

export default defineConfig({
  // During an update, a visitor can get a new page while its stylesheet is not there yet. So every page has its own styles.
  build: { inlineStylesheets: 'always' },
  ...(site ? { site } : {}),
  output: 'static',
  // The publication test builds a second set of content and needs its own cache.
  cacheDir: process.env.ASTRO_CACHE_DIR || './node_modules/.astro',
  integrations: site ? [sitemap()] : [],
  markdown: {
    processor: satteri({
      hastPlugins: [
        // VoiceOver in Safari does not announce a list without bullets as a list, unless it has this role.
        { name: 'list-role', element: { filter: ['ul', 'ol'], visit: (node, ctx) => ctx.setProperty(node, 'role', 'list') } },
      ],
    }),
  },
  vite: { plugins: [tailwindcss()] },
});
