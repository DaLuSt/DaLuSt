---
title: Data Initiatives Atlas
question: How does an international principle become national law?
description: An open knowledge graph of the laws, standards and organisations that govern data, and how they connect.
categories: [Data governance, Knowledge graphs]
technologies: [Python, Markdown, YAML]
role: Creator and maintainer
status: published
visibility: public
featured: true
order: 2
cover: ./images/data-initiatives-atlas.png
coverAlt: Data Initiatives Atlas, with filters on the left and a graph that connects international bodies to countries
demo: https://dalust.github.io/Data-Initiatives-Atlas/
repository: https://github.com/DaLuSt/Data-Initiatives-Atlas
flow:
  title: From text file to interactive graph
  steps:
    - { title: Describe, text: "Each law, body or standard is one text file with its sources." }
    - { title: Relate, text: Every typed relationship says whether it is a sourced fact or an interpretation. }
    - { title: Validate, text: "Structure, sources and references are checked." }
    - { title: Generate, text: "One generator makes the graph, the search and the open data files." }
  fallback: "If the generator meets an unknown relationship or a duplicate, it stops and writes nothing."
---

## The problem

Rules about data work on several levels. An international principle influences a European law, the law leads to national
measures, and those refer to standards. Each piece is documented somewhere. The connections between them usually are not.

## Why I started it

I wanted to see how the rules about data fit together: which law follows from which agreement, and who watches over it. A list
does not show that. A map of connections does.

## What it does

The Atlas records laws, organisations, standards, strategies and platforms, and the relationships between them, from the
United Nations and the European Union down to individual countries. You can follow a chain from a treaty to a national
regulator, or compare countries side by side.

## Choices that shaped it

- **Text files are the source of truth.** There is no database. Every change is visible in the history.
- **Fact and interpretation are kept apart.** A relationship that the Atlas concludes itself is marked as such.
- **The graph never invents a link.** It shows only what the files declare, in the direction they declare it.
- **Unknown is an answer.** Open questions are kept in a public list instead of being filled in.

## Where it stands

The interactive graph is live, and the data is free to reuse under CC0. It is a map of the territory, not a legal source:
check a date or citation against the original before you rely on it.

## What I learned

**It is more complicated than it looks.** Take the date on which a law takes effect. That sounds like a simple fact, but it is
not always in the law itself. For one Argentine law it follows from a general rule in the civil code, and for one in Monaco
from the constitution.

## What I got wrong

**A birthday that nobody checked.** Some entries in the Atlas started on 1 January. For 33 of them the source gave only a year. The day had been filled in, because
the field asked for a full date.

The Atlas already had a rule against this. It was in the documentation, where nobody trips over it. The European directive on
electronic invoicing, for example, stood at 1 January 2014. Its own text leads to 26 May.

**What changed:** those 33 dates are now empty, with the year in the text. And the rule became a check: a start date on 1 January
gives a warning, unless the entry also mentions that day in its text.
