---
title: "\"Done\" does not say how it ended"
description: "In the open data of the Dutch parliament, every bill has a field called \"Afgedaan\": done, true or false."
publishedAt: 2026-12-29
project: lexscope
atlas: []
status: published
visibility: private
---

In the open data of the Dutch parliament, every bill has a field called "Afgedaan": done, true or false.

It is true for bills that were adopted. It is also true for bills that were rejected.

I ran into this while building LexScope, which follows Dutch and European legislation. Take two bills that the Senate rejected in April 2026. In the data, both simply say: done.

That is not a mistake. The field tells you whether the work is finished. It does not tell you what came out of it.

So where is the outcome?

- In a letter from the Senate. That is a scan, and about one in five cannot be read automatically.
- In the official record of the meeting, in a fixed sentence such as "I note that this bill has been adopted unanimously." It usually appears seven to nine weeks later.

LexScope reads both. As long as neither gives a clear answer, it says that there is a decision, and not which one. That looks less complete, but it is correct.

A status is an answer. Before you use it, check which question it answers.

Which "done" in your systems hides two different endings?
