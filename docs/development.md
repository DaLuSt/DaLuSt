# Development

Needs Node 22.23.4 or later.

```sh
npm ci
npm run dev        # http://localhost:4321
npm run check      # types
npm test           # unit tests, and a build that proves non-public content stays out
npm run build
npm run test:e2e   # browser and accessibility tests on the build; first time: npx playwright install chromium
```

## Add a project

Create `src/content/projects/<name>.md`. The fields are defined and checked in `src/schemas/project.ts`; an existing project
is a good example.

- It appears on the site only with `status: published` **and** `visibility: public`.
- `featured: true` puts it on the homepage. The first five by `order` also get a line in the opening drawing.
- A `cover` needs a `coverAlt`.
- The text below the fields becomes the project page. `flow` adds the diagram: two to five steps, and what happens if one fails.
- Projects that share a category are shown as related.

This repository is public. A draft is hidden from the site, not from GitHub. See
[decision 0001](decisions/0001-public-repository-boundary.md).

## Add an article

Add one file to `src/content/insights/`; the file name becomes the address. It needs a `title`, `description`, `categories`,
`publishedAt`, `status` and `visibility`. `projects` links to projects by file name. The overview, the homepage (newest three)
and the RSS feed follow by themselves. Write drafts outside this public repository until Daan approves them.

## Add a job, education or skills

- Timeline: one file in `src/content/experience/`. `order` 1 is the most recent; raise the others. `kind` is `work`, `internship`,
  `education`, or `independent`, which is drawn as a branch. Dates are left out: those are on LinkedIn. The homepage shows only
  entries with `current: true`.
- Skills, tools, certificates and languages: one file per group in `src/content/skills/`. `projects` links to projects by file name. A name that does not
  exist stops the build.

## Where things are

| What | Where |
|---|---|
| Name, tagline, email, links, navigation | `src/config/site.ts` |
| Colours, fonts | `src/styles/global.css` |
| Reading content | `src/services/content/`, the only place that may use `astro:content` |
| Opening drawing | `src/components/home/strands.ts` |
| Preview image for shared links | `public/share.png`, drawn by `npm run share-image` |

## Public address

Putting the site online: [deployment](deployment/cloudflare.md).

Cloudflare's build of `main` uses the real address, which adds canonical URLs, the preview image and the sitemap. To try that elsewhere, set
`SITE_URL`, for example `SITE_URL=https://example.com npm run build`. Without it every page is `noindex` and `robots.txt`
blocks everything, which is right for previews.
