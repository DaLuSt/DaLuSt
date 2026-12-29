---
title: "The check that had nothing to compare with"
description: "The first published version of LexScope missed 25 dossiers. None of my checks complained."
publishedAt: 2026-12-29
project: lexscope
atlas: []
status: published
visibility: private
---

The first published version of LexScope missed 25 dossiers. None of my checks complained.

LexScope follows Dutch and European legislation, and renews its data every night. On 25 December 2026, the European source left out fields for 161 of the 268 proposals. The answer looked normal. It was just incomplete.

There was a check for this. It compares each new version with the one before, and stops when too much changes at once. But this was the first version. There was nothing to compare it with, so it passed.

Fifteen minutes later the next run had everything, and the dossiers were back. LexScope now refuses an incomplete answer on a first run as well.

What I learned: a check that compares with yesterday says nothing on day one. That is also true after a rebuild, a migration, or when you add a new source. Those are exactly the days when most can go wrong.

So a pipeline needs two kinds of checks:

- Is this very different from last time?
- Is this complete by itself?

Which of your checks would let everything through on the first day?
