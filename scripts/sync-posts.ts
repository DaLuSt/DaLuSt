/**
 * Keeps src/content/posts/ in step with the approved posts in linkedin/queue/. Run it after adding or changing a post:
 * `npm run sync-posts`. .github/workflows/posts.yml runs it every day, to add the link once a post is out on LinkedIn.
 * A page that has that link is never changed again, so a correction made there stays.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readLog, type LogComment } from './linkedin/log.ts';
import { readQueue } from './linkedin/queue.ts';
import { amsterdam } from './linkedin/schedule.ts';
import { field, forSite, postFile, withLink } from './posts.ts';

const own = 'https://api.github.com/repos/DaLuSt/DaLuSt';
const graph = 'https://dalust.github.io/Data-Initiatives-Atlas/graph.json';
const path = (id: string) => fileURLToPath(new URL(`../src/content/posts/${id}.md`, import.meta.url));

async function json<T>(url: string): Promise<T> {
  const token = url.startsWith(own) && process.env['GITHUB_TOKEN'];
  const response = await fetch(url, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return (await response.json()) as T;
}

async function readComments(): Promise<LogComment[]> {
  const [log] = await json<{ number: number }[]>(`${own}/issues?labels=linkedin-log&state=all&sort=created&direction=asc`);
  if (!log) return [];
  const comments: LogComment[] = [];
  for (let page = 1, size = 100; size === 100; page++) {
    const batch = await json<LogComment[]>(`${own}/issues/${log.number}/comments?per_page=100&page=${page}`);
    comments.push(...batch);
    size = batch.length;
  }
  return comments;
}

const links = new Map(readLog(await readComments(), 'DaLuSt').flatMap(({ id, link }) => (link ? [[id, link]] : [])));
const open = readQueue()
  .filter(forSite)
  .map((post) => ({ post, old: existsSync(path(post.id)) ? readFileSync(path(post.id), 'utf8') : undefined }))
  .filter(({ old }) => !old || !field(old, 'linkedin'));

// The names of the Atlas entries are only needed for posts that have some.
const names = new Map<string, string>();
if (open.some(({ post }) => post.entities.length)) {
  const { nodes } = await json<{ nodes: { id: string; label: string; name_en?: string }[] }>(graph);
  for (const { id, label, name_en } of nodes) names.set(id, name_en ?? label);
}
let changed = 0;
for (const { post, old } of open) {
  const date = (old && field(old, 'publishedAt')) || amsterdam(new Date()).date;
  const page = postFile(post, date, names, old && field(old, 'visibility'));
  const link = links.get(post.id);
  const file = link ? withLink(page, link) : page;
  if (file === old) continue;
  writeFileSync(path(post.id), file);
  console.log(`${old ? 'Changed' : 'Added'}: ${post.title}`);
  changed++;
}
console.log(`${changed} posts added or changed`);
