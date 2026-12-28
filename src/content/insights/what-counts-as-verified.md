---
title: What counts as “verified” when an AI agent reads your sources?
description: A link that opens proves very little. Four questions tell you what an agent really checked.
categories: [AI agents, Data governance]
publishedAt: 2026-12-28T22:10:00Z
projects: [data-initiatives-atlas, architecture-knowledge-graph, vision-zero-monitor, lexscope]
status: published
visibility: public
---

“Verified” is a comforting word. It sounds as if someone has looked, so you don’t have to.

I build my open-source projects with AI coding agents. They read laws, strategies and official websites, and write down what
they find. But when an agent reports that something is verified, what did it actually do?

That turned out to be a good question. My own projects had several answers.

## A link that opens proves very little

The [Data Initiatives Atlas](https://dalust.github.io/Data-Initiatives-Atlas/) is an open map of the laws, standards and
organisations that govern data. It separates three checks that are easy to confuse.

| Check | What it tells you |
| --- | --- |
| The website answers | The address is real |
| The link opens | The source points to a real page |
| Someone read the page | The page does, or does not, support the claim |

Only the third one counts as verified. That was a lesson, not a starting point. In August 2026 an early quality check of 125
entries said about the sources: “no URL in this repository has been fetched”. The links looked fine. Nobody had opened them.

## Wrong can look exactly like right

Reading the pages brought up mistakes that no link check would find.

- **The wrong law.** A search for the Dutch land registry act returned the number BWBR0007376. That number is real and the
  link opens. It belongs to the Archiefwet 1995, the public records act.
- **The guessed day.** A Finnish act on health data had 1 January 2019 as its start date. No source gave that day. The act
  entered into force on 1 May.
- **The quote that wasn’t one.** The Atlas quoted the World Health Organization as “dedicated to advancing global health”.
  Its own page says “dedicated to advancing health for all”. That is close, but a quote should not be close.

In December 2026 a script looked up the quotes in 445 entries again. All of them were already marked as verified. In 89, every
source could be read, but a quoted passage was not on the page. Most of those pages had not changed. The “quotes” were
paraphrases, or the Atlas’s own words in quotation marks.

## What “verified” means now

The strictest definition is in the [Architecture Knowledge Graph](https://archknowledge.github.io/). A source is verified for
one claim, never for a whole entry. Four things must be true:

1. Someone opened the source itself, not a search result, a summary or a memory of it.
2. They found the passage.
3. The passage says what the entry says.
4. The check is written down, with its date.

An AI agent may do this check, but the record has to say so.

The other projects found their own answers. In [Vision Zero Monitor](https://dalust.github.io/Vision-Zero-Monitor/), a script
compares the quoted road safety targets with the official documents every month, word for word.
[LexScope](https://dalust.github.io/LexScope/) goes the other way. It follows new legislation by taking data straight from
official sources, and does not allow AI-written content in that data.

## What still needs a person

A script can tell you that a sentence is on a page. An agent can tell you that it seems to support a claim. Whether the claim
is good advice is another matter.

That is why AI stops at “proposed” in the Architecture Knowledge Graph. Only people can approve something. On 28 December 2026
it held 436 pieces of knowledge, and not one had been approved. That is nothing to boast about, but it does tell you how far
to trust it.

## What I learned

“Verified” is itself a claim, and it needs a source too. So when an agent says it, ask four questions. What did you open?
Which passage? Does it really say this? When did you look?

If there is no answer, the honest label is “not checked yet”. That works for people as well.

## Sources

- Atlas: [the three checks and the wrong law](https://github.com/DaLuSt/Data-Initiatives-Atlas/blob/main/docs/re-verification.md),
  [the early quality check](https://github.com/DaLuSt/Data-Initiatives-Atlas/blob/main/validation/final-quality-gate.md) and
  [the check of 445 entries](https://github.com/DaLuSt/Data-Initiatives-Atlas/blob/main/discovery/unresolved/other.md), row 299
- Finland: [Act 552/2019](https://www.finlex.fi/fi/laki/alkup/2019/20190552)
- World Health Organization: [About WHO](https://www.who.int/about), read on 28 December 2026
- Architecture Knowledge Graph:
  [source policy](https://github.com/ArchKnowledge/Architecture-Knowledge-Graph/blob/main/00-system/governance/source-policy.md)
  and [approval rules](https://github.com/ArchKnowledge/Architecture-Knowledge-Graph/blob/main/00-system/governance/approval-rules.yaml)
- Vision Zero Monitor:
  [the quote check](https://github.com/DaLuSt/Vision-Zero-Monitor/blob/main/scripts/commitments/verify_sources.py)
- LexScope: [rules for AI agents](https://github.com/DaLuSt/LexScope/blob/main/AGENTS.md), in Dutch
