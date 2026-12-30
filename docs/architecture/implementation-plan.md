# Implementation plan

Status on 2026-12-30: phases 0 to 9 finished, phase 4 without a photo. The site is on [dalust.me](https://dalust.me/).
Phase 11 is on. Each phase ends with a working build and a short report.

| Phase | Result | Needs from Daan |
|---|---|---|
| 0 Inspection | [Assessment](repository-assessment.md) | Done |
| 1 Discovery | [Profile](../content/professional-profile.md) and [open points](../content/open-points.md). Notes that are not for the public stay outside this repository | Done |
| 2 Design | [Proposal](../design-system/design-proposal.md) and homepage concept | Approved |
| 3 Foundation | Astro project, tokens, layout, navigation, theme, schemas, content service, CI, homepage | Done |
| 4 Core pages | Home with Contact; a page about Daan; a page for experience and skills | Photo (optional) |
| 5 Portfolio | Overview, filter, four project pages with diagrams, current figures, and the articles and posts about them | Done |
| 6 Insights | Overview, article page, filters and a search bar for articles and short posts, RSS, the first four articles | Done |
| 7 Profile README | Shorter README with projects and brand | Done |
| 8 Quality | Test rounds of [28](../quality/2026-12-28.md), [29](../quality/2026-12-29.md) and [30 December](../quality/2026-12-30.md) | Done |
| 9 Deployment preparation | [Configuration and steps](../deployment/cloudflare.md), DNS and rollback notes | Done |
| 10 Later | [Ideas](../ideas.md). GitHub Issues holds only the log of the LinkedIn posts | None |
| 11 LinkedIn on a schedule | On since 2026-12-29. [How it works](../linkedin.md) | A new key about every 60 days |

The site names employers but gives no dates; it refers to LinkedIn for those.

## Phase 11: LinkedIn on a schedule

Asked by Daan on 2026-12-29. Approved posts about all the work go to LinkedIn by themselves, instead of posts about the Data
Initiatives Atlas only. [How it works](../linkedin.md).

| Step | Status |
|---|---|
| 1. Atlas posting off | Done, in the Atlas repository |
| 2. Queue and posting here | Done. Every post links to dalust.me |
| 3. Short posts on the site | Done. They are there as soon as they are approved, and get the LinkedIn link later. Nine appear only after they went out on LinkedIn |
| 4. Posts that are not about the Atlas | Done. There is a post for every posting day until 13 March 2027, except the days that Daan planned on LinkedIn itself |
| 5. Key, trial and switch | Done by Daan on 2026-12-29 |
| 6. Less dependent on when GitHub starts a run | Done on 2026-12-30: a run every hour, and one that is up to eleven hours early waits |
| 7. First post that goes out by itself | Planned for 31 December 2026 |

## Structure

```text
README.md              GitHub profile, stays in the root
public/                favicon, social images
src/
  components/          layout, projects, insights, common
  content/             projects, insights, experience, expertise
  content.config.ts    Zod schemas
  layouts/  pages/  styles/
  services/content/    only access to content, and the publication filter
  config/site.ts       name, tagline, navigation, confirmed links
tests/
docs/
```

Folders are created when they get their first file.

## Quality gate in CI

- Type check, unit tests for the content service, production build.
- Publication test: fixtures that are draft or private must not occur anywhere in `dist/`.
- Playwright with axe on every page type, in both themes, at 390, 768 and 1440 pixels, in Chromium, Firefox and WebKit.
- Check of internal links and of unique titles and descriptions.

Automated checks find only part of all accessibility problems, so phase 8 also had a keyboard round. A check by a person
with a screen reader has not been done.

## Deployment

- A push to `main` updates the public profile README and the website at once.
- The snake on the profile is renewed every twelve hours, no longer at every push to `main`.
- Daan approved production on 2026-12-27. Pull requests are merged once the tests pass, and `main` is what the site shows.
- The steps are in [deployment](../deployment/cloudflare.md).

## Risks

| Risk | Measure |
|---|---|
| Private information in a public repository | [Decision 0001](../decisions/0001-public-repository-boundary.md) |
| Project numbers go out of date | Leave them out, or show them with a date |
| Overstated authorship | State the role and the use of AI coding agents on each project page |
| Test version found through a search engine | Without `SITE_URL` the site asks search engines to stay away |
