/**
 * Adds posts that have gone out on LinkedIn to src/content/posts/. Run by .github/workflows/posts.yml, or by hand with
 * `npm run sync-posts`. Reads two logs: the one of this repository (docs/linkedin.md), and the one of the Data Initiatives Atlas
 * repository, which posted until December 2026.
 * Files that exist are never changed, so a correction made here stays.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readLog, type LogComment as Comment } from './linkedin/log.ts';
import { ATLAS, readQueue } from './linkedin/queue.ts';
import { postFile, preparedPost, publishedPosts, slug, type LogComment } from './posts.ts';

const github = 'https://api.github.com/repos/DaLuSt/';
const api = `${github}Data-Initiatives-Atlas`;
const own = `${github}DaLuSt`;
const atlas = 'https://dalust.github.io/Data-Initiatives-Atlas';
const bank = 'docs/linkedin-page-posts.md';
const folder = fileURLToPath(new URL('../src/content/posts/', import.meta.url));

async function get(url: string, accept = 'application/vnd.github+json'): Promise<Response> {
  const token = url.startsWith(github) && process.env['GITHUB_TOKEN'];
  const response = await fetch(url, { headers: { Accept: accept, ...(token ? { Authorization: `Bearer ${token}` } : {}) } });
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return response;
}
const json = async <T>(url: string) => (await (await get(url)).json()) as T;

/** Undefined when there is no log yet. */
async function readComments<T>(repository: string, label: string): Promise<T[] | undefined> {
  const [log] = await json<{ number: number }[]>(`${repository}/issues?labels=${label}&state=all&sort=created&direction=asc`);
  if (!log) return undefined;
  const comments: T[] = [];
  for (let page = 1, size = 100; size === 100; page++) {
    const batch = await json<T[]>(`${repository}/issues/${log.number}/comments?per_page=100&page=${page}`);
    comments.push(...batch);
    size = batch.length;
  }
  return comments;
}
const comments = await readComments<LogComment>(api, 'linkedin-ideas');
if (!comments) throw new Error('The log of the Atlas was not found');
const ownLog = readLog((await readComments<Comment>(own, 'linkedin-log')) ?? [], 'DaLuSt');

const present = readdirSync(folder)
  .map((name) => readFileSync(folder + name, 'utf8'))
  .join('\n');
const missing = publishedPosts(comments).filter(({ link }) => !present.includes(link));
// A post about an article is left out: the article is on the site already.
const queue = readQueue().filter(({ article }) => !article);
const ownMissing = ownLog.flatMap(({ id, date, link }) => {
  const post = link && !present.includes(link) ? queue.find((item) => item.id === id) : undefined;
  return post && link ? [{ ...post, link, date }] : [];
});
if (missing.length || ownMissing.length) {
  const { nodes } = await json<{ nodes: { id: string; label: string; name_en?: string }[] }>(`${atlas}/graph.json`);
  const names = new Map(nodes.map(({ id, label, name_en }) => [id, name_en ?? label]));
  for (const post of missing) {
    const [commit] = await json<{ sha: string }[]>(`${api}/commits?path=${bank}&until=${post.loggedAt}&per_page=1`);
    if (!commit) throw new Error(`No text found for post ${post.number}`);
    const text = await (await get(`${api}/contents/${bank}?ref=${commit.sha}`, 'application/vnd.github.raw+json')).text();
    const prepared = preparedPost(text, post.number);
    const file = `${folder}${slug(prepared.title)}.md`;
    if (existsSync(file)) throw new Error(`${file} exists already, for another post`);
    writeFileSync(file, postFile(post, prepared, names, ATLAS));
    console.log(`Added: ${prepared.title}`);
  }
  for (const { link, date, ...post } of ownMissing) {
    const file = `${folder}${post.id}.md`;
    if (existsSync(file)) throw new Error(`${file} exists already, for another post`);
    writeFileSync(file, postFile({ link, date }, post, names, post.project));
    console.log(`Added: ${post.title}`);
  }
}
console.log(`${missing.length + ownMissing.length} new posts`);
