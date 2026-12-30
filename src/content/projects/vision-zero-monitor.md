---
title: Vision Zero Monitor
question: What if everyone in Europe got home safely?
description: Europe wants to come close to zero road deaths by 2050. This monitor puts the countries side by side, and shows which of them have set their own goal.
categories: [Open data, Regulation]
technologies: [TypeScript, React, Python]
role: Creator and maintainer
status: published
visibility: public
featured: true
order: 1
cover: ./images/vision-zero-monitor.png
coverAlt: Country comparison in Vision Zero Monitor, a table with road deaths per country, the rate per million inhabitants and the change since 2019
demo: https://dalust.github.io/Vision-Zero-Monitor/
repository: https://github.com/DaLuSt/Vision-Zero-Monitor
flow:
  title: From official source to public page
  steps:
    - { title: Fetch, text: Eurostat and the EU Publications Office are checked every week. }
    - { title: Normalise, text: "Each value keeps its source, status and dates." }
    - { title: Validate, text: Schemas and statistical rules are applied and sources compared. }
    - { title: Publish, text: "Only changed, valid files go live." }
  fallback: "If a check fails, nothing is replaced and the last valid data stay online."
---

## The vision

Imagine a Europe where every journey ends at home. No empty chair, no phone call in the night. The European Union has put a
date on that idea: close to zero road deaths by 2050. The first milestone is 2030, with half as many deaths and serious
injuries.

We are not there yet. In 2024, 19,933 people died on EU roads. That is about 54 every day.

## Why I started it

Europe shares one destination, but every country drives there at its own speed. I wanted to see them side by side: who is
pulling ahead, who is stuck, and who has dared to say out loud where they want to be.

## What it does

**It compares the countries.** You see the 27 Member States and four neighbours next to each other, with deaths per million
inhabitants and a history that starts in 1999. The differences are large. Between 2019 and 2024, Poland, Lithuania and
Slovenia cut road deaths by about a third. In Estonia and Ireland the number went up.

**It shows who has set a goal.** Twelve national strategies are included so far, quoted word for word from the official
documents. Where a goal can be measured, the country's own figures stand next to it.

**It keeps the European rules in view.** A register shows which road safety laws apply and which are still on their way.

## Choices that shaped it

- **Traceable to the source.** Each observation carries its source, status, publication date and retrieval date.
- **Missing stays missing.** A value that was not published is shown as missing, never estimated.
- **Preliminary is not official.** Early figures from the European Commission are shown separately, and never used in charts or
  targets.
- **No server.** The site is static and reads files that were validated before publication.

## Where it stands

The site is live and has numbered releases that are archived on Zenodo with a
[DOI](https://doi.org/10.5281/zenodo.23437733), so that others can cite it. Serious injuries are not covered yet, and more
national strategies will follow. A country without one on the site is not necessarily standing still.

## What I learned

**We are moving in the right direction, but we have to work harder.** In 2024, 12% fewer people died on EU roads than in 2019.
The EU goal is to halve road deaths
between 2020 and 2030. The line goes down, but not steeply enough.

## What I got wrong

**The right goal, from the wrong year.** The first version of the site said that Europe wants to halve road deaths by 2030 compared with 2019. I had the starting year
wrong. The official text says "between 2020 and 2030". The Commission's own charts do count from 2019, which makes it easy to
mix up.

One year sounds like a detail. It is not: 22,757 people died in 2019, and 18,830 in 2020. Half of the first is almost 2,000
deaths more than half of the second.

**What changed:** the site now names both years, and says which one its charts use. Goals are quoted word for word, with a link
to the document, and a script compares the quotes with the documents every month.
