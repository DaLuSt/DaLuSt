# Development

Needs Node 22.23.4 or later.

```sh
npm ci
npm run dev        # http://localhost:4321
npm run check      # types
npm test           # unit tests, and a build that proves non-public content stays out
npm run build
npm run test:e2e   # browser and accessibility tests on the build; first time: npx playwright install chromium
                   # BROWSER=firefox or BROWSER=webkit (Safari) runs them there; CI runs all three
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

## Short posts

An approved post is one file in `linkedin/queue/`, see [Posts on LinkedIn](linkedin.md). `npm run sync-posts` makes its page in
`src/content/posts/`. Run it after adding or changing a post, and commit both; the tests check that they match. So a post is on the
site as soon as it is approved, often before LinkedIn.

- `.github/workflows/posts.yml` runs the same script once a day. When a post has gone out, it adds the link to LinkedIn, and shows
  the page if it [waited for that](linkedin.md#add-a-post). It puts
  the change on the branch `posts-sync`, runs the tests there, and moves `main` forward only if they pass.
- A page with that link is never changed again, so it can be corrected here.
- A post that announces an article has no page of its own, because the article is on the site.
- To take a post off the site: `visibility: private` in its page. A `hold` line in the queue does the same, and also stops LinkedIn.
- The closing link and the hashtags are left out. The page links to the project or to the entries in the Atlas.
- The oldest six posts went out from the Atlas repository, so they are not in the queue.

## Figures on the project pages

`scripts/figures.ts` says which figures each project page shows and how they follow from the data that the project publishes.
`npm run sync-figures` refreshes `src/data/figures.json`. The daily job `.github/workflows/posts.yml` does that once a week.

- The same run looks up the latest release on GitHub and the last change that was not made by a scheduled bot. If GitHub does not answer, the old ones stay.
- The page shows the day of the data, so an old figure is never presented as new.
- If a project cannot be read, or its first figure halves, the old figures stay and the run on GitHub shows a warning.
- LexScope leaves budget laws out of its own counts, so they are left out here too.

## The decision to try

The page of the Architecture Knowledge Graph lets visitors try one decision. `src/data/da-adr-0006.json` is an unchanged copy of
`https://archknowledge.github.io/api/decisions/da-adr-0006.json`. When that decision changes, replace the file. Then check the plainer
words in `TryDecision.astro`, the sentence there about who reviewed it, and the test.

## Add a question to "Guess first"

The homepage asks the questions in `src/data/guesses.ts`, one at a time. Check the figure at its source, link that source, and let
Daan approve the question and the answer. Use nothing that a planned LinkedIn post still has to tell. Guesses are not saved or sent.

## Add a word that means two things

The page `/words/` shows the words in `src/data/words.ts`. Each needs an example that really happened in a project, and a public article
or post about it. Daan approves each word. Then run `npm run share-image`: the picture for shared links names the words, in
`scripts/share-image.ts`.

## Overrides in package.json

`overrides` replaces three packages with a known vulnerability, because the latest `svgo` (used by Astro) and `miniflare` (used by
Wrangler) still ask for the old versions. At each update of Astro or Wrangler: remove the entry, run `npm install` and `npm audit`, and
only put it back if the alert returns.

## Follow one law

The page `/follow-one-law/` shows the steps in `src/data/one-law.ts`. The length of the line follows from the dates, and its colour changes
after the deadline. Daan approved the text, so ask before changing it. Two sentences can go out of date: the one about the court, which
names the day it was checked, and the one about the clocks, which names the next change. Run `npm run share-image` after a change to the
question at the top.

## Add a job, education or skills

- Timeline: one file in `src/content/experience/`. `order` 1 is the most recent; raise the others. `kind` is `work`, `internship`,
  `education`, or `independent`, which is drawn as a branch. Dates are left out: those are on LinkedIn. The homepage shows only
  entries with `current: true`.
- Skills, tools, certificates and languages: one file per group in `src/content/skills/`.
- A skill with proof has a `name`, one sentence in `shows`, and `links` such as `projects/lexscope`, `insights/…`, `posts/…`,
  `experience/…` or `skills/certificates`. It can be opened on the page. Links to something hidden are left out, and without any
  link left the skill is plain text. A link to something that does not exist stops the build. Daan confirms every proof. The sentence says what
  a project does or what the timeline already says, never details of an employer's work.

## Where things are

| What | Where |
|---|---|
| Name, tagline, email, links, navigation | `src/config/site.ts` |
| Colours, fonts | `src/styles/global.css` |
| Reading content | `src/services/content/`, the only place that may use `astro:content` |
| Opening drawing | `src/components/home/strands.ts` for the lines, `Strands.astro` for pulling them straight |
| Preview images for shared links | `public/share.png` and `public/share/`, drawn by `npm run share-image`. Run it after adding or renaming a project or article |

## Public address

Putting the site online: [deployment](deployment/cloudflare.md).

Cloudflare's build of `main` uses the real address, which adds canonical URLs, the preview image and the sitemap. To try that elsewhere, set
`SITE_URL`, for example `SITE_URL=https://example.com npm run build`. Without it every page is `noindex` and `robots.txt`
blocks everything, which is right for previews.
