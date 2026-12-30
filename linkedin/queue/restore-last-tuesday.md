---
title: Restore last Tuesday
order: 150
project: architecture-knowledge-graph
date: 2027-03-09
site: after-linkedin
---

"We have two copies of everything, so we do not need a backup."

Then somebody deletes a table. A moment later, it is gone in both.

A second copy that runs along protects you when a machine or a building fails. It does not protect you from a mistake, because it copies the mistake too. Google's book Site Reliability Engineering puts it like this: "replication and redundancy are not recoverability."

There is one simple test. Ask for the data as it was last Tuesday.

• If you can get it back, you have a backup.
• If nobody knows how, you have two copies of today.
• If somebody says "in theory", you know what to practise.

What helps is a copy that is kept apart, that nobody can change or delete with an everyday account, and that has been restored at least once as a test.

This is one of the patterns in the Architecture Knowledge Graph, my open collection of architecture knowledge. That collection is an early preview, written with AI assistance and still being reviewed. This lesson is much older than my project, and still easy to forget.

The same book repeats a well-known line: "No one really wants to make backups; what people really want are restores."

When did you last restore something, just to see if it works?

Explore: https://dalust.me/projects/architecture-knowledge-graph/

#dataarchitecture #backup #resilience #datamanagement
