# Implementation plan

Status on 2026-12-28: phases 0 to 5 finished, phase 4 without a photo;
phases 6 to 9 finished, the site is on
[dalust.me](https://dalust.me/). Each phase ends with a working build and a short report.

| Phase | Result | Needs from Daan |
|---|---|---|
| 0 Inspection | [Assessment](repository-assessment.md) | Done |
| 1 Discovery | [Profile](../content/professional-profile.md) and [open points](../content/open-points.md). Notes that are not for the public stay outside this repository | Done |
| 2 Design | [Proposal](../design-system/design-proposal.md) and homepage concept | Approved |
| 3 Foundation | Astro project, tokens, layout, navigation, theme, schemas, content service, CI, homepage | Done |
| 4 Core pages | Home with About and Contact; a page for experience and skills | Photo (optional) |
| 5 Portfolio | Overview, filter, four project pages, diagrams | Done |
| 6 Insights | Overview, article page, categories, RSS, the first three articles | Done |
| 7 Profile README | Shorter README with projects and brand | Done |
| 8 Quality | [Test round](../quality/2026-12-28.md) | Done |
| 9 Deployment preparation | [Configuration and steps](../deployment/cloudflare.md), DNS and rollback notes | Done |
| 10 Later | [Ideas](../ideas.md); GitHub Issues is turned off for this repository | None |
| 11 LinkedIn on a schedule | Planned, see [below](#phase-11-linkedin-on-a-schedule) | The decisions listed there |

The site names employers but gives no dates; it refers to LinkedIn for those.

## Phase 11: LinkedIn on a schedule

Asked by Daan on 2026-12-29. Not built yet.

**Goal:** an approved post goes to Daan's LinkedIn profile by itself, on a schedule that Daan sets. These posts cover all the
work: articles, projects and lessons. They replace the posts that are only about the Data Initiatives Atlas.

**What exists:** the Atlas repository posts its prepared texts twice a week, on Saturday and one other weekday, between 16:00
and 20:00. It skips Dutch public holidays and logs every post. This site reads that log and shows the posts under Insights.

| Step | Result |
|---|---|
| 1. Queue here | One file per post, with a status and a date or a place in the queue. Drafts stay outside this repository until approved |
| 2. Posting here | The Atlas's posting tools moved or reused, with the same log, holiday rule and at most one post a day |
| 3. Trial | Runs that show the next post and send nothing |
| 4. Switch | Atlas posting off first, then posting here on, so that nothing goes out twice |
| 5. Site | Short posts are read from the new log. The ones already shown stay |

**Rules:** nothing goes out without Daan's approval of that text. An article gets a post only after its page is live. A failed
post is logged and not repeated the same day. One switch stops everything.

**Needed from Daan**

- The rhythm: twice a week as now, or a date per post.
- What happens to the Atlas posts that are still waiting: mix them in, keep some, or drop them.
- The LinkedIn access key, stored by Daan as a secret in this repository. It expires after about 60 days, so it needs renewing.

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
- Playwright with axe on every page type, in both themes, at 390, 768 and 1440 pixels.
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
