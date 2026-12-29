---
title: Architecture advice that shows its reasons
description: One tool, one situation, two different winners. Why I want architecture advice to show its working.
categories: [Data architecture, AI agents]
publishedAt: 2026-12-29T17:33:00Z
projects: [architecture-knowledge-graph]
status: published
visibility: public
---

I asked my own tool for advice, and it gave me two different winners.

The situation: a data set needs history. Corrections can apply to the past, and old reports must be reproducible. The decision
tree put a bitemporal data model first. That model keeps two timelines: when something was true, and when you knew it. The
scores, a little further down in the same answer, put a simpler history table first: 64.4 percent against 55.6.

If the tool had shown only its conclusion, I would never have noticed.

## Two methods, two questions

The tool is the [Architecture Knowledge Graph](https://archknowledge.github.io/), my open collection of patterns, principles and
decisions. It is an early preview, written with AI assistance. A program walks through its decision trees and shows how it got
to an answer.

The tree asks what you need. Must a correction that applies to the past be visible as it was known at the time? Yes. Then a
simple history table is not enough, because it only records when a row changed.

The scores ask what an option costs. The simple table wins there, because the database does most of the work. Let corrections
count double, and the bitemporal model comes first.

So neither is broken. The tree checks whether an option does the job. The scores compare the options, but do not check that.
An option can score well and still miss the requirement.

## What good advice should tell you

This is what I now want to see with any architecture advice, from a tool, a colleague or a consultant:

| Question | In this example |
| --- | --- |
| Which facts decided it? | History is needed, and corrections can apply to the past |
| What would change it? | Without those corrections, there is no advice yet, only another question |
| What does it cost? | Complex writes and queries, more storage, and a model that many people don’t know |
| What is still unknown? | If you leave out a fact, it asks. If you answer “unknown”, the advice is provisional |
| Who has checked it? | A person reviewed the decision, but not the two patterns it recommends |

The second question is the most useful one. It tells you when to come back. If the answer to one of those facts changes in two
years, you know which decision to reopen.

You can [try this decision yourself](/projects/architecture-knowledge-graph/#try-a-decision): change one answer and see what happens to
the advice.

## My own review changed the advice

Visible reasons also make it possible to disagree. In December 2026 I reviewed three decisions, with questions that an AI
assistant had prepared. The advice changed in all three.

Two of the changes were about history:

- **Reports that must be reproducible.** If history was only needed for analysis, the tree still went straight to the
  bitemporal model. Now it advises a simpler history table, and to keep each report with the figures it used.
- **The reason for each change.** The tree went straight to event sourcing, a design in which every change is stored as an
  event. Now it first asks whether those events must be replayed. If not, an extra field for the reason is enough.

Both times, the tree had chosen the heavier solution. The words sounded right. Only the route showed that a question was missing.

## What this does not prove

Advice with reasons can still be wrong. It is only easier to catch.

On 29 December 2026 the graph held 436 pieces of knowledge, and all of them were still proposals. Of its 43 decisions, four had
been reviewed by a person, and that person was me. For three of them I judged a description of the changes, not every possible
situation. So use it for ideas and discussion, not as an authority.

## What I learned

A good decision machine takes more time than you expect. Getting an answer out of it is the quick part. The work is in the
questions it should have asked.

So the next time somebody gives you a recommendation, ask one thing before you agree: what would have to be different for you to
advise something else? If there is no answer, you have been given a conclusion, not advice.

## Sources

All from the [Architecture Knowledge Graph](https://github.com/ArchKnowledge/Architecture-Knowledge-Graph), read on
29 December 2026:

- The decision *Select Historical Data Strategy*, with its decision tree and scoring model. The example comes from the command in
  the README.
- The [review of three decisions](https://github.com/ArchKnowledge/Architecture-Knowledge-Graph/issues/149), 28 December 2026.
