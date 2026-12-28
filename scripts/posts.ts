/** Turns posts that went out on LinkedIn into content files. No network: see sync-posts.ts. */

export interface LogComment {
  body: string;
  created_at: string;
  user: { login: string } | null;
}
export interface Published {
  number: number;
  date: string;
  link: string;
  /** Moment of the log entry. The text is taken as it was then, because prepared posts are sometimes rewritten later. */
  loggedAt: string;
}
export interface Prepared {
  title: string;
  entities: string[];
  text: string;
}

const logLine = /^Posted idea post (\d+) on (\d{4}-\d{2}-\d{2}): (https:\/\/www\.linkedin\.com\/feed\/update\/urn:li:(?:share|ugcPost|activity):\d+\/)$/;

/** Only what the posting workflow itself logged as posted. Failures, other people's comments and posts without a link do not count. */
export function publishedPosts(comments: LogComment[]): Published[] {
  return comments.flatMap(({ body, created_at, user }) => {
    const match = user?.login === 'github-actions[bot]' && logLine.exec(body.trim());
    return match ? [{ number: Number(match[1]), date: match[2]!, link: match[3]!, loggedAt: created_at }] : [];
  });
}

export function preparedPost(bank: string, number: number): Prepared {
  const start = new RegExp(`^### Post ${number}\\. (.+)$`, 'm').exec(bank);
  if (!start) throw new Error(`Post ${number} is not in the list of prepared posts`);
  const rest = bank.slice(start.index + start[0].length);
  const section = rest.slice(0, /^#{2,3} /m.exec(rest)?.index);
  const text = /^```text\n([\s\S]*?)\n```$/m.exec(section)?.[1]?.trim();
  if (!text) throw new Error(`Post ${number} has no text`);
  const listed = /^\*Kind:.*?Atlas entities: (.*?)\.?\*$/m.exec(section)?.[1] ?? '';
  return { title: start[1]!.trim(), entities: listed.split(',').map((id) => id.trim()), text };
}

const isList = (line: string) => /^(• |- |\d+\. )/.test(line);

/** Everything outside a web address is plain text on LinkedIn, so it must not turn into Markdown or HTML. */
const plain = (line: string) =>
  line
    .split(/(https?:\/\/\S+)/)
    .map((part, index) => (index % 2 ? part : part.replace(/[\\`*_[\]<>~|&]/g, '\\$&')))
    .join('')
    .replace(/^([#+=-])/, '\\$1');

/** Bullets become lists. The closing link to the Atlas and the hashtags are left out: the page has its own links. */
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

export const slug = (title: string) =>
  title
    .normalize('NFKD')
    .replace(/[\u0300-\u036f'’]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

function summary(text: string): string {
  const first = text.split('\n')[0]!.trim();
  return first.length <= 240 ? first : `${first.slice(0, 239).replace(/\s+\S*$/, '')}…`;
}

/** The content file. JSON strings are valid YAML, so no title can break the fields. */
export function postFile(published: Pick<Published, 'date' | 'link'>, prepared: Prepared, names: Map<string, string>, project?: string): string {
  const atlas = prepared.entities.flatMap((id) => (names.has(id) ? [`  - { id: ${id}, name: ${JSON.stringify(names.get(id))} }`] : []));
  return `---
title: ${JSON.stringify(prepared.title)}
description: ${JSON.stringify(summary(prepared.text))}
publishedAt: ${published.date}
linkedin: ${published.link}
${project ? `project: ${project}\n` : ''}${atlas.length ? `atlas:\n${atlas.join('\n')}` : 'atlas: []'}
status: published
visibility: public
---

${toMarkdown(prepared.text)}
`;
}
