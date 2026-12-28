/**
 * Adds posts that have gone out on LinkedIn to src/content/posts/. Run by .github/workflows/posts.yml, or by hand with
 * `npm run sync-posts`. The Data Initiatives Atlas repository prepares, schedules and logs the posts; this only reads it.
 * Files that exist are never changed, so a correction made here stays.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { postFile, preparedPost, publishedPosts, slug, type LogComment } from './posts.ts';

const api = 'https://api.github.com/repos/DaLuSt/Data-Initiatives-Atlas';
const atlas = 'https://dalust.github.io/Data-Initiatives-Atlas';
const bank = 'docs/linkedin-page-posts.md';
const folder = fileURLToPath(new URL('../src/content/posts/', import.meta.url));

async function get(url: string, accept = 'application/vnd.github+json'): Promise<Response> {
  const token = url.startsWith(api) && process.env['GITHUB_TOKEN'];
  const response = await fetch(url, { headers: { Accept: accept, ...(token ? { Authorization: `Bearer ${token}` } : {}) } });
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return response;
}
const json = async <T>(url: string) => (await (await get(url)).json()) as T;

const [log] = await json<{ number: number }[]>(`${api}/issues?labels=linkedin-ideas&state=all&sort=created&direction=asc`);
if (!log) throw new Error('The log of posts was not found');
const comments: LogComment[] = [];
for (let page = 1, size = 100; size === 100; page++) {
  const batch = await json<LogComment[]>(`${api}/issues/${log.number}/comments?per_page=100&page=${page}`);
  comments.push(...batch);
  size = batch.length;
}

const present = readdirSync(folder)
  .map((name) => readFileSync(folder + name, 'utf8'))
  .join('\n');
const missing = publishedPosts(comments).filter(({ link }) => !present.includes(link));
if (missing.length) {
  const { nodes } = await json<{ nodes: { id: string; label: string; name_en?: string }[] }>(`${atlas}/graph.json`);
  const names = new Map(nodes.map(({ id, label, name_en }) => [id, name_en ?? label]));
  for (const post of missing) {
    const [commit] = await json<{ sha: string }[]>(`${api}/commits?path=${bank}&until=${post.loggedAt}&per_page=1`);
    if (!commit) throw new Error(`No text found for post ${post.number}`);
    const text = await (await get(`${api}/contents/${bank}?ref=${commit.sha}`, 'application/vnd.github.raw+json')).text();
    const prepared = preparedPost(text, post.number);
    const file = `${folder}${slug(prepared.title)}.md`;
    if (existsSync(file)) throw new Error(`${file} exists already, for another post`);
    writeFileSync(file, postFile(post, prepared, names));
    console.log(`Added: ${prepared.title}`);
  }
}
console.log(`${missing.length} new posts`);
