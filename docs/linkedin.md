# Posts on LinkedIn

Approved posts go to Daan's LinkedIn profile by themselves, on a schedule. The workflow is
[linkedin.yml](../.github/workflows/linkedin.yml), the code is in `scripts/linkedin/`, and the posts are in `linkedin/queue/`.

It has been on since 29 December 2026. [Switch it on](#switch-it-on) says how that was done and how to stop it.

## The route of a text

dalust.me is the centre: every text leads there first, and from there to the project.

1. A draft is written outside this repository, because everything here is public.
2. Daan approves it.
3. An article goes to `src/content/insights/`, a short post to `linkedin/queue/` with a page made by `npm run sync-posts`. Both are on
   dalust.me as soon as they are merged. A post with `site: after-linkedin` follows after step 4.
4. The post goes out on LinkedIn on its day. It links to the article, or to the page of the project on dalust.me, never
   straight to the website of the project. The tests refuse anything else.
5. The page on dalust.me links on to the project.

## Add a post

Add one file to `linkedin/queue/`, and run `npm run sync-posts` to make its page on the site. Being on `main` means that Daan has approved the text. This repository is public, so a
post can be read here before it goes out, and a draft does not belong here.

```
---
title: Do not copy, query
order: 10
project: data-initiatives-atlas
---

The text, exactly as LinkedIn should show it.

Explore: https://dalust.me/projects/data-initiatives-atlas/

#dataarchitecture
```

| Field | Meaning |
|---|---|
| `title` | For the log and the site. LinkedIn does not show it |
| `order` | The lowest goes first. Steps of 10 leave room in between |
| `project` | Optional. File name of a project on the site. `data-initiatives-atlas` also counts for the one-in-three rule |
| `article` | Optional. File name of an article. The post waits until that page is live |
| `date` | Optional, such as `2027-01-31`. The post goes out on that day, whatever its order. If that fails, on the next posting day |
| `hold` | Optional. A reason. The post is skipped, and is not on the site, until the line is gone |
| `site` | Optional. `after-linkedin`: the page appears on the site after the post went out, instead of at once |
| `entities` | Optional. Entries of the Atlas that the facts come from |

With `site: after-linkedin` the page stays hidden until the log says that the post went out. The next daily run then shows it, with
the date it went out. To show it earlier, remove that line and set `visibility: public` in its page. To keep a post off the site
altogether, use `visibility: private` without a `site` line: the import leaves that as it is, and LinkedIn does not look at it.

LinkedIn shows plain text only, up to 3,000 characters. Do not rename a file after it went out: the log refers to its name.
The tests check every file.

## When posts go out

- Every Saturday and one other weekday, which differs per week, between 16:00 and 20:00 in Amsterdam. Never
  outside those hours: if GitHub starts too late, the post goes out on the next posting day.
- GitHub starts scheduled runs hours late. From 24 November to 28 December 2026, a run of the old Atlas schedule started within
  these hours on only 8 of 32 days. So a run is planned every hour, and one that starts up to eleven hours early waits. GitHub stops
  a job after six hours, so two jobs wait one after the other. If a whole day passes without a run, the post goes out on the next
  posting day, or start it [by hand](#switch-it-on).
- Not on a Dutch public holiday. That post moves to the next free day.
- At most one post or attempt a day.
- At most one post in three is about the Atlas: after one, two others go first. If there are no others, nothing goes out.
  A post with a `date` goes out on that day even if it breaks this rule, so check the rule when you give a post about the Atlas a date.

`npm run linkedin queue` shows what is planned. The summary of a run on GitHub shows it too, and knows what has gone out.

## The log

The issue "LinkedIn posts: log" gets a comment for every step. The first run makes it. Only comments by the workflow and by Daan
count.

| Comment | What happens next |
|---|---|
| `Sending <file> on <date>` | Written just before sending. With nothing after it, the result is unknown and the post is not sent again |
| `Posted <file> on <date>: <link>` | Done. The next day its page on the site gets the link to LinkedIn, or appears if it waited for this |
| `Failed <file> on <date>: <reason>` | LinkedIn did not take it. It is tried again on the next posting day |

Did you post one by hand, or plan it on LinkedIn itself? Comment `Posted <file> on <date>: by hand` once it is out. Then it counts for
the one-in-three rule and is never sent again, also when its `hold` line goes. If the result was unknown, look on LinkedIn and comment
the `Posted` or the `Failed` line.

## Switch it on

Only Daan can do this. Nobody else needs to see the key: never put it in a file, an issue or a chat.

1. **Environment.** In this repository: *Settings → Environments → New environment*, named `linkedin`. Under *Deployment branches*
   choose *Selected branches* and add `main`. Do not add a required reviewer, because posts go out at varying times.
2. **Key.** Run `python3 tools/linkedin_auth.py` in the
   [Atlas repository](https://github.com/DaLuSt/Data-Initiatives-Atlas/blob/main/docs/credentials.md#running-the-authorisation-script),
   as for the Atlas. It shows three values. Add them to the environment `linkedin` here:
   - secrets `LINKEDIN_ACCESS_TOKEN` and `LINKEDIN_AUTHOR_URN`
   - variable `LINKEDIN_TOKEN_EXPIRES`
3. **Try.** *Actions → Post on LinkedIn → Run workflow*, with "Only show" ticked. The summary shows the next post and the coming
   days. Nothing is sent.
4. **On.** *Settings → Secrets and variables → Actions → Variables*: add the repository variable `LINKEDIN_ENABLED` with the value
   `true`.

**To stop:** delete `LINKEDIN_ENABLED`, and cancel a run under *Actions* that is still waiting. To stop one post, add a `hold` line.
**To post now:** run the workflow with "Only show" unticked. That needs the switch to be on, and
is the only way to post outside the hours above.

## Renew the key

The key works for about 60 days. In the last 14 days, each new comment in the log says so. Repeat step 2 and replace the values.

## Safety

- Only the step that sends can read the key. It runs no packages from outside.
- The key is never written to the log, and LinkedIn's own answer is not copied either.
- A pull request cannot start the workflow, and it only runs from `main`.
