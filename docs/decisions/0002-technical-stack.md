# 0002: Static Astro site on Cloudflare Workers

Status: accepted and implemented in phase 3, 2026-12-27

## Decision

| Part | Choice | Reason |
|---|---|---|
| Framework | Astro 7, static output | Content site, almost no client JavaScript |
| Language | TypeScript **6**, strict | `@astrojs/check` 0.9 accepts TypeScript 5 or 6, not the current 7 |
| Styling | Tailwind CSS 4 through `@tailwindcss/vite`, tokens as CSS variables | One source for light and dark theme |
| Content | Astro content collections with Zod, Markdown | Validated at build time. MDX follows when a page needs it |
| Icons | `@lucide/astro`, when the first icon is needed | Inline SVG, only what is used |
| Fonts | Self-hosted through Fontsource | No request to a font service |
| Diagrams | Steps in the project file, drawn with HTML and CSS | Readable for screen readers and on a phone, no script. Mermaid only if a diagram needs more |
| Hosting | Cloudflare Workers static assets, **without** the Astro adapter | The adapter is only needed for on-demand rendering |
| Node | 22.23.4 or later | Minimum for Astro 7.5 |

No database, CMS or contact form in the first release. Cloudflare Web Analytics is on, by Daan's choice of 2026-12-27.
Cloudflare adds its script and its bot check to the live site; the repository contains neither. `src/pages/privacy.astro`
describes both, so change that page when a Cloudflare setting changes.

## Checked

A minimal project with Astro 7.5.3, MDX, sitemap, Tailwind 4.3.5, Lucide and TypeScript 6.0.3 was installed outside this
repository. `astro check` gave no errors, `astro build` succeeded, a draft entry did not reach `dist/`, and
`wrangler deploy --dry-run` accepted a static configuration. Nothing was deployed.

## Known advisories

`npm audit` reports advisories in `domutils` and `css-what`, which Astro uses through SVGO. They concern hostile SVG or
HTML input. Only files from this repository are processed, during the build, so visitors are not exposed. The proposed fix is
a downgrade to Astro 5; wait for an Astro update instead.

## Wrangler, not `cf`

Cloudflare recommends its new `cf` CLI for new projects. This site uses Wrangler: it is what Cloudflare's own Git builds run
by default, one small file is enough, and `cf` adds typed settings for code that this site does not have. Wrangler is pinned in
`package.json`, because Cloudflare uses that version.

## Content provider

Pages import from `src/services/content/`, never from `astro:content`. That module holds the only publication filter
(`status: published` and `visibility: public`). A later CMS replaces the module, not the pages.
