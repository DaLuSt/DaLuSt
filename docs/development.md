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

## Short posts from LinkedIn

`src/content/posts/` holds the posts that have gone out on LinkedIn, with the text they had that day. [Posts on LinkedIn](linkedin.md)
explains how they go out. Until December 2026 the
[Data Initiatives Atlas repository](https://github.com/DaLuSt/Data-Initiatives-Atlas) did that.
`.github/workflows/posts.yml` reads both logs once a day and adds what is new. It puts the new files on the branch `posts-sync`,
runs the tests there, and moves `main` forward only if they pass; Cloudflare then publishes. To run it by hand: `npm run sync-posts`.

- A post that announces an article is left out, because the article is on the site already.
- A post that has not gone out has no LinkedIn link in the log, and without that link neither the script nor the build accepts it.
- An existing file is never changed, so it can be corrected here.
- To take a post off the site, set `visibility: private`. Do not delete the file, or the next run adds it again.
- The closing link to the Atlas and the hashtags are left out. The page has links to the Atlas entries and to LinkedIn.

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
| Preview images for shared links | `public/share.png` and `public/share/`, drawn by `npm run share-image`. Run it after adding or renaming a project or article |

## Public address

Putting the site online: [deployment](deployment/cloudflare.md).

Cloudflare's build of `main` uses the real address, which adds canonical URLs, the preview image and the sitemap. To try that elsewhere, set
`SITE_URL`, for example `SITE_URL=https://example.com npm run build`. Without it every page is `noindex` and `robots.txt`
blocks everything, which is right for previews.
