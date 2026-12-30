/** Reads the approved posts in linkedin/queue/. Only Node itself is used, so the job that holds the key installs nothing. */
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const ATLAS = 'data-initiatives-atlas';
/** LinkedIn's limit for the text of a post. */
export const LIMIT = 3000;

export interface QueuedPost {
  /** The file name. The log refers to it, so a file keeps its name. */
  id: string;
  title: string;
  order: number;
  text: string;
  project?: string;
  /** File name of the article the post announces. The post waits until that page is live. */
  article?: string;
  /** Go out on this day instead of by order. */
  date?: string;
  /** Reason to skip the post for now. */
  hold?: string;
  /** The page on the site appears once the post is out on LinkedIn, instead of at once. */
  site?: 'after-linkedin';
  /** Entries of the Data Initiatives Atlas that the facts come from. */
  entities: string[];
}

const fields = ['title', 'order', 'project', 'article', 'date', 'hold', 'site', 'entities'];

export function parsePost(id: string, file: string): QueuedPost {
  const fail = (message: string): never => {
    throw new Error(`linkedin/queue/${id}.md: ${message}`);
  };
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) fail('use lower-case letters, digits and hyphens in the file name');
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(file.replace(/\r\n/g, '\n'));
  if (!match) return fail('the fields between two lines of --- are missing');
  const values = new Map<string, string>();
  for (const line of match[1]!.split('\n').filter((line) => line.trim())) {
    const [, key, value] = /^([a-z]+): +(\S.*)$/.exec(line) ?? fail(`cannot read the line "${line}"`);
    if (!fields.includes(key!)) fail(`unknown field "${key}"`);
    if (values.has(key!)) fail(`"${key}" is there twice`);
    values.set(key!, value!.trim());
  }
  const title = values.get('title') ?? fail('title is missing');
  const order = Number(values.get('order') ?? fail('order is missing'));
  if (!Number.isInteger(order)) fail('order must be a whole number');
  const date = values.get('date');
  if (date && !isDate(date)) fail('date must be a real day, written as 2027-01-31');
  if (values.has('site') && values.get('site') !== 'after-linkedin') fail('site can only be after-linkedin');
  const text = match[2]!.trim();
  if (!text) fail('the text is missing');
  if (text.length > LIMIT) fail(`the text has ${text.length} characters, the limit is ${LIMIT}`);
  const entities = (values.get('entities') ?? '').split(',').map((entity) => entity.trim()).filter(Boolean);
  const optional = (['project', 'article', 'date', 'hold', 'site'] as const).flatMap((key) => (values.has(key) ? [[key, values.get(key)!]] : []));
  return { id, title, order, text, entities, ...Object.fromEntries(optional) };
}

export const isDate = (value: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().startsWith(value);

export function readQueue(folder = fileURLToPath(new URL('../../linkedin/queue/', import.meta.url))): QueuedPost[] {
  return readdirSync(folder)
    .filter((name) => name.endsWith('.md'))
    .map((name) => parsePost(name.slice(0, -3), readFileSync(folder + name, 'utf8')))
    .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
}
