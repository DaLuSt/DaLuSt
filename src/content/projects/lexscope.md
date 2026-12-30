---
title: LexScope
question: Which rules are coming, and when do they apply?
description: Tracks Dutch and European legislation from first proposal to entry into force, updated every night.
categories: [Regulation, Open data]
technologies: [Python, JavaScript]
role: Creator and maintainer
status: published
visibility: public
featured: true
order: 3
cover: ./images/lexscope.png
coverAlt: English dashboard of LexScope, with a search field and the number of dossiers per stage
followOneLaw: true
demo: https://dalust.github.io/LexScope/en/
repository: https://github.com/DaLuSt/LexScope
flow:
  title: Every night, from four sources to one overview
  steps:
    - { title: Fetch, text: "Dutch parliament, Bulletin of Acts and Decrees, Dutch legislation database and the EU Publications Office." }
    - { title: Combine, text: "Records about the same law become one dossier with a timeline." }
    - { title: Compare, text: Rules check each dossier and the difference with the day before. }
    - { title: Publish, text: "The website, feeds and open data files are renewed." }
  fallback: "If one source fails or looks wrong, its previous data stay in use and the others go on."
---

## The problem

A new rule passes many hands before it applies: a proposal, parliament, publication, entry into force and, for European
directives, transposition into national law. Each step is published in a different place, with its own numbers.

## Why I started it

I wanted to know which rules are coming without having to check several official websites. The information is public, but you
have to know where to look, and look again every day.

## What it does

LexScope follows Dutch and European legislation as dossiers. Each dossier has a status, a timeline and links to the official
documents. You can search, filter by sector, and subscribe to a feed. The site is available in Dutch and English.

## Choices that shaped it

- **Status follows from events.** A law is "in force" only if a publication and a date support it.
- **Suspicious change is held back.** If too many dossiers change at once, the new data are not published until the cause is
  clear.
- **Failures are visible.** The site shows the state of every source, and opens an issue when something breaks.
- **Limits are written down.** What is missing or uncertain has its own page in the documentation.

## Where it stands

The first version went live in December 2026 and is still being built. LexScope is not an official publication and gives no
legal advice.

## What I learned

**Good information provision is half the work.** Before LexScope can say anything useful about a law, the sources have to be
collected, matched and checked. When that foundation is right, the overview almost follows by itself. When it is not, no
design can repair it.

## What I got wrong

**Two laws that were still "on their way".** LexScope follows laws from a fixed starting date, 24 December 2024. That sounded like a clear boundary. But a proposal can cross it: two proposals were
still on my list, while the law that came out of them had been published before that date. So the site showed them as if they were
still in progress.

No check complained. From inside my own selection, everything was correct. I only found out when I tried a whole extra year.

**What changed:** for every proposal it follows, LexScope now also looks for a law from before the starting date. It can only find
one if the official gazette names the number of the proposal, so that limit is written down as well.
