---
title: Vision Zero Monitor
question: Is Europe on course to halve road deaths by 2030?
description: Follows Europe’s road safety figures, laws and commitments. Every figure links back to its official source.
categories: [Open data, Regulation]
technologies: [TypeScript, React, Python]
role: Creator and maintainer
status: published
visibility: public
featured: true
order: 1
cover: ./images/vision-zero-monitor.png
coverAlt: Overview page of Vision Zero Monitor, with EU road deaths, the yearly change and progress towards the 2030 benchmark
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

## The problem

The European Union wants to halve road deaths and serious injuries between 2020 and 2030, and to come close to zero deaths
by 2050. Whether that is working is hard to see. The figures are at Eurostat, the laws in EUR-Lex, and the commitments in
separate policy documents.

## Why I started it

A target only means something if you can see how far away it is. I wanted one page where the figures, the laws and the
promises stand next to each other, so that anyone can check the progress for themselves.

## What it does

Vision Zero Monitor brings the three together. It follows road deaths in the EU Member States and four neighbouring countries,
keeps a register of European road safety legislation, and sets the targets that governments have stated next to the official
figures.

## Choices that shaped it

- **Traceable to the source.** Each observation carries its source, status, publication date and retrieval date.
- **Missing stays missing.** A value that was not published is shown as missing, never estimated.
- **Preliminary is not official.** Early figures from the European Commission are shown separately, and never used in charts or
  targets.
- **No server.** The site is static and reads files that were validated before publication.

## Where it stands

The site is live and has numbered releases that are archived on Zenodo with a
[DOI](https://doi.org/10.5281/zenodo.23437733), so that others can cite it. Serious injuries are not covered yet.

## What I learned

**We are moving in the right direction, but we have to work harder.** In 2024, 12% fewer people died on EU roads than in 2019.
The goal for 2030 is 50% fewer. The line goes down, but not steeply enough.
