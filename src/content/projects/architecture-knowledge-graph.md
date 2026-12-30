---
title: Architecture Knowledge Graph
question: Which architecture fits this situation, and why?
description: "Architecture patterns, decisions and standards as connected objects you can query. An early preview: all content is still a draft."
categories: [Data architecture, Knowledge graphs]
technologies: [Python, Markdown, MCP]
role: Creator and maintainer
status: published
visibility: public
featured: true
order: 4
cover: ./images/architecture-knowledge-graph.png
coverAlt: Homepage of the Architecture Knowledge Graph, with a drawing of connected concepts, patterns and principles
tryDecision: true
demo: https://archknowledge.github.io/
repository: https://github.com/ArchKnowledge/Architecture-Knowledge-Graph
flow:
  title: From situation to reasoned advice
  steps:
    - { title: Ask, text: You name a decision and describe your situation. }
    - { title: Reason, text: Decision trees and rules are applied to your facts. }
    - { title: Advise, text: "Options are ranked, with reasons, downsides and level of trust." }
    - { title: Decide, text: The choice stays with you. A draft decision record helps to write it down. }
  fallback: "If a fact is missing, it asks the next question, or shows under which answers each option holds."
---

## The problem

Architecture knowledge is spread over documents, diagrams, standards and people's heads. That makes it hard to find, and
harder to see why something was advised and whether the reason still applies.

## Why I started it

Architecture advice often reaches you as a conclusion. I wanted to see the route to it: which facts counted, which options were
dropped, and what would have changed the answer.

## What it does

Each concept, pattern, principle, decision or standard is one object with a fixed identity and typed links to others. Because
decision trees and scoring models are data as well, a program can walk through them and explain its answer. The graph can be
used on the website, from the command line, or by an AI assistant through a local server.

## Choices that shaped it

- **People approve, AI does not.** AI may draft and link objects. Approval needs a record of who decided what.
- **Trust is visible.** Every object shows its status, confidence and sources.
- **No source is better than an invented one.** The source list stays empty until a source has been checked.
- **Advice shows its reasons,** and which of your answers would change it.

## Where it stands

This is an early preview. The content was written with AI assistance and is still a draft: use it for ideas and discussion,
not as an authority. I have reviewed the first few decisions myself, and that changed the advice. Nothing has been approved yet:
checking more sources and finding more reviewers comes next.

## What I learned

**A good decision machine takes more time than you expect.** Building something that gives an answer is the quick part. An
answer you can rely on needs sources, clear rules and people who review them, and that takes much longer.

## What I got wrong

**A difficult test that was not difficult.** I wanted to know what the graph adds to what an AI assistant already knows. So I made a list of 27 questions that I expected
assistants to get wrong, about recent changes and common mistakes.

Then a large AI model answered them, without the graph and without the internet. It had all 27 right. A smaller one had 25
right and 2 partly right. My difficult questions were not difficult, so the test could not show what the graph adds.

**What changed:** that result now stands at the top of the list, for everyone to read. The next questions should come from real
users, not from what I think is difficult.
