# Implementation plan

Status: phases 3 and 5 finished on 2026-12-27; phase 4 partly, as sections of the homepage;
phase 9 prepared, nothing deployed. Each phase ends with a working build and a short report.

| Phase | Result | Needs from Daan |
|---|---|---|
| 0 Inspection | [Assessment](repository-assessment.md) | Done |
| 1 Discovery | [Profile](../content/professional-profile.md) and [open points](../content/open-points.md). Notes that are not for the public stay outside this repository | Main facts confirmed; LinkedIn export follows later |
| 2 Design | [Proposal](../design-system/design-proposal.md) and homepage concept | Approved |
| 3 Foundation | Astro project, tokens, layout, navigation, theme, schemas, content service, CI, homepage | Done |
| 4 Core pages | Home, About, Expertise, Experience, Contact | Approved text, photo (optional) |
| 5 Portfolio | Overview, filter, four project pages, diagrams | Done. Reading the texts, "Why I started it" above all |
| 6 Insights | Overview, article page, tags, RSS | A first article; schema follows in this phase |
| 7 Profile README | Shorter README with projects and brand | Approval; visible as soon as it is merged |
| 8 Quality | Full test round | None |
| 9 Deployment preparation | [Configuration and steps](../deployment/cloudflare.md), DNS and rollback notes | Connecting the repository; approval to go live |
| 10 Later | Ideas as GitHub issues | None |

The site gives no employer or dates; it refers to LinkedIn for those. Phase 7 can be
done before the site is live.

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

Automated checks find only part of all accessibility problems, so phase 8 also has a keyboard and screen reader round.

## Deployment

- A push to `main` updates the public profile README at once. Website work therefore stays on a branch until it is approved.
- `main` also triggers the snake workflow. Limit that trigger or remove the workflow in phase 7.
- Production deployment stays off until explicit approval.
- The steps are in [deployment](../deployment/cloudflare.md).

## Risks

| Risk | Measure |
|---|---|
| Private information in a public repository | [Decision 0001](../decisions/0001-public-repository-boundary.md) |
| Project numbers go out of date | Leave them out, or show them with a date |
| Overstated authorship | State the role and the use of AI coding agents on each project page |
| Test version found through a search engine | Without `SITE_URL` the site asks search engines to stay away |
