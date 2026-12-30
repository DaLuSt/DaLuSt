/** Turns approved posts into content files. No network: see sync-posts.ts. */
import type { Entry } from './linkedin/log.ts';
import type { QueuedPost } from './linkedin/queue.ts';

/** A post about an article gets no page of its own: the article is on the site. */
export const forSite = (post: QueuedPost) => !post.hold && !post.article;

const isList = (line: string) => /^(• |- |\d+\. )/.test(line);

/** Everything outside a web address is plain text on LinkedIn, so it must not turn into Markdown or HTML. */
const plain = (line: string) =>
  line
    .split(/(https?:\/\/\S+)/)
    .map((part, index) => (index % 2 ? part : part.replace(/[\\`*_[\]<>~|&]/g, '\\$&')))
    .join('')
    .replace(/^([#+=-])/, '\\$1');

/** Bullets become lists. The closing link and the hashtags are left out: the page has its own links. */
export function toMarkdown(text: string): string {
  const lines = text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => !/^(#[\p{L}\p{N}_]+\s*)+$/u.test(line) && !/^Explore[^:]*: https:\/\/\S+$/.test(line));
  const result = lines.map((line, index) => {
    if (!line) return '';
    if (isList(line)) {
      const [, marker, item] = /^(•|-|\d+\.) (.*)$/.exec(line)!;
      return `${marker === '•' ? '-' : marker} ${plain(item!)}${lines[index + 1] && !isList(lines[index + 1]!) ? '\n' : ''}`;
    }
    const next = lines[index + 1];
    // A list needs an empty line before it, another line of text a hard line break.
    return plain(line) + (next ? (isList(next) ? '\n' : '\\') : '');
  });
  return result.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

function summary(text: string): string {
  const first = text.split('\n')[0]!.trim();
  return first.length <= 240 ? first : `${first.slice(0, 239).replace(/\s+\S*$/, '')}…`;
}

/** The content file. JSON strings are valid YAML, so no title can break the fields. */
export function postFile(post: QueuedPost, date: string, names: Map<string, string>, visibility = 'public'): string {
  const atlas = post.entities.map((id) => {
    if (!names.has(id)) throw new Error(`${post.id}: ${id} is not in the Atlas`);
    return `  - { id: ${id}, name: ${JSON.stringify(names.get(id))} }`;
  });
  return `---
title: ${JSON.stringify(post.title)}
description: ${JSON.stringify(summary(post.text))}
publishedAt: ${date}
${post.project ? `project: ${post.project}\n` : ''}${atlas.length ? `atlas:\n${atlas.join('\n')}` : 'atlas: []'}
status: published
visibility: ${visibility}
---

${toMarkdown(post.text)}
`;
}

export const field = (file: string, name: string) => new RegExp(`^${name}: (.+)$`, 'm').exec(file.split('\n---\n')[0]!)?.[1];

export const withLink = (file: string, link: string) => file.replace(/^publishedAt: .+$/m, (line) => `${line}\nlinkedin: ${link}`);

/**
 * The page as it should be today. `out` is the line in the log that says the post went out.
 * With `site: after-linkedin` the page is hidden until then, and gets the date of that day. Otherwise its visibility is left alone.
 */
export function pageFor(post: QueuedPost, old: string | undefined, out: Entry | undefined, today: string, names: Map<string, string>): string {
  const late = post.site === 'after-linkedin';
  const date = (late && out?.date) || (old && field(old, 'publishedAt')) || today;
  const visibility = late ? (out ? 'public' : 'private') : old && field(old, 'visibility');
  const page = postFile(post, date, names, visibility);
  return out?.link ? withLink(page, out.link) : page;
}
