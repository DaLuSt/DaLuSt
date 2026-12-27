# 0001: Nothing private in this repository

Status: accepted, 2026-12-27. Point 5 is implemented in `tests/unit/publication.test.ts`

## Context

This repository has to stay public, because it is the GitHub profile. The project brief asks for a knowledge base in
`docs/profile/`, a source register that is not published, and content with `visibility: private` or `status: draft`.

Everything committed here is readable by anyone, on every branch and in the history, even if the website never shows it.
A `visibility: private` field therefore keeps content off the **website**, but does not make it private.

## Decision

1. Research, the source register, LinkedIn exports and unconfirmed personal facts are never committed. `docs/profile/`,
   `private/` and `research/` are in `.gitignore`.
2. `status: draft` is allowed only for text that may be read by the public before it is finished.
3. Confidential material and anything about an employer that is not already public stays out, also in drafts, commit
   messages, issues and pull requests.
4. The `visibility` field stays in the schemas as a second barrier for the build. It is not a storage place.
5. A build test proves that non-public entries do not reach `dist/`: no route, sitemap entry, RSS item or metadata.

## Consequence

The internal knowledge base needs a home outside this repository, for example a separate private repository.
