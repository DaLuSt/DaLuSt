/**
 * The only module that reads content. Pages and components import from here, never from `astro:content`,
 * so that another source can replace it and nothing can skip the publication filter.
 */
import { getCollection, render, type CollectionEntry } from 'astro:content';
import { readQueue } from '../../../scripts/linkedin/queue';
import { words } from '../../components/common/search';
import { isPublic } from '../../schemas/publication';
import { readingTime } from './reading-time';
import { relatedItems } from './related';

export type Project = CollectionEntry<'projects'>['data'] & { slug: string };
type WithProjects<Data> = Omit<Data, 'projects'> & { slug: string; projects: Project[] };
export type Experience = WithProjects<CollectionEntry<'experience'>['data']>;
export interface Skill {
  name: string;
  shows?: string;
  links: { title: string; href: string }[];
}
export type SkillGroup = Omit<CollectionEntry<'skills'>['data'], 'items'> & { slug: string; items: Skill[] };
export type Insight = WithProjects<CollectionEntry<'insights'>['data']> & { minutes: number };
export type Post = CollectionEntry<'posts'>['data'] & { slug: string; minutes: number };

const byOrder = (a: { order: number }, b: { order: number }) => a.order - b.order;

export async function getProjects(): Promise<Project[]> {
  const entries = await getCollection('projects', ({ data }) => isPublic(data));
  return entries.map(({ id, data }) => ({ ...data, slug: id })).sort(byOrder);
}

export async function getFeaturedProjects(): Promise<Project[]> {
  return (await getProjects()).filter((project) => project.featured);
}

/** One entry per project page: the project, its text, what is written about it, and other projects that share a category. */
export async function getProjectPages() {
  const projects = await getProjects();
  const articles = await getInsights();
  const posts = await getPosts();
  const entries = await getCollection('projects', ({ data }) => isPublic(data));
  return Promise.all(
    projects.map(async (project) => {
      const { Content } = await render(entries.find(({ id }) => id === project.slug)!);
      return {
        project,
        Content,
        articles: articles.filter((article) => article.projects.some(({ slug }) => slug === project.slug)),
        posts: posts.filter((post) => post.project === project.slug),
        related: relatedItems(project, projects),
      };
    }),
  );
}

/** Finds projects by file name. Hidden projects are left out; a name that does not exist stops the build. */
async function projectFinder() {
  const existing = new Set((await getCollection('projects')).map(({ id }) => id));
  const visible = await getProjects();
  return (slugs: string[], owner: string) =>
    slugs.flatMap((slug) => {
      if (!existing.has(slug)) throw new Error(`${owner} refers to the project "${slug}", which does not exist`);
      return visible.filter((project) => project.slug === slug);
    });
}

export async function getExperience(): Promise<Experience[]> {
  const entries = await getCollection('experience', ({ data }) => isPublic(data));
  const find = await projectFinder();
  return entries.map(({ id, data }) => ({ ...data, slug: id, projects: find(data.projects, id) })).sort(byOrder);
}

/** A skill keeps its sentence only if at least one of its links is public. A link to something that does not exist stops the build. */
export async function getSkills(): Promise<SkillGroup[]> {
  const onPage = '/experience/#';
  const targets = new Map<string, { title: string; href: string } | undefined>();
  // A post with a `hold` line exists, but is not in the collection.
  for (const { id, hold } of readQueue('linkedin/queue/')) if (hold) targets.set(`posts/${id}`, undefined);
  for (const collection of ['projects', 'insights', 'posts', 'experience', 'skills'] as const) {
    for (const { id, data } of await getCollection(collection)) {
      const href = collection === 'experience' || collection === 'skills' ? `${onPage}${id}` : `/${collection}/${id}/`;
      targets.set(`${collection}/${id}`, isPublic(data) ? { title: data.title, href } : undefined);
    }
  }
  const entries = await getCollection('skills', ({ data }) => isPublic(data));
  return entries
    .map(({ id, data }) => ({
      ...data,
      slug: id,
      items: data.items.map((item): Skill => {
        if (typeof item === 'string') return { name: item, links: [] };
        const links = item.links.flatMap((link) => {
          if (!targets.has(link)) throw new Error(`The skill "${item.name}" links to "${link}", which does not exist`);
          return targets.get(link) ?? [];
        });
        return links.length ? { name: item.name, shows: item.shows, links } : { name: item.name, links };
      }),
    }))
    .sort(byOrder);
}

/** Articles, newest first. */
export async function getInsights(): Promise<Insight[]> {
  const entries = await getCollection('insights', ({ data }) => isPublic(data));
  const find = await projectFinder();
  return entries
    .map(({ id, data, body = '' }) => ({ ...data, slug: id, projects: find(data.projects, id), minutes: readingTime(body) }))
    .sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime());
}

/** One entry per article page: the article, its text, and other articles that share a category. */
export async function getInsightPages() {
  const articles = await getInsights();
  const entries = await getCollection('insights', ({ data }) => isPublic(data));
  return Promise.all(
    articles.map(async (article) => {
      const { Content } = await render(entries.find(({ id }) => id === article.slug)!);
      return { article, Content, related: relatedItems(article, articles) };
    }),
  );
}

/** Short posts, newest first. */
export async function getPosts(): Promise<Post[]> {
  const entries = await getCollection('posts', ({ data }) => isPublic(data));
  return entries
    .map(({ id, data, body = '' }) => ({ ...data, slug: id, minutes: readingTime(body) }))
    .sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime() || a.title.localeCompare(b.title));
}

export async function getPostPages() {
  const posts = await getPosts();
  const entries = await getCollection('posts', ({ data }) => isPublic(data));
  return Promise.all(
    posts.map(async (post) => ({ post, Content: (await render(entries.find(({ id }) => id === post.slug)!)).Content })),
  );
}

/** The different words in each public article and short post, by address, for the search bar. Addresses of links do not count. */
export async function getSearchWords(): Promise<Record<string, string>> {
  const found: [string, string][] = [];
  for (const [section, entries] of [
    ['insights', await getCollection('insights', ({ data }) => isPublic(data))],
    ['posts', await getCollection('posts', ({ data }) => isPublic(data))],
  ] as const) {
    for (const { id, body = '' } of entries) {
      const text = body.replace(/\]\([^)]*\)/g, '] ').replace(/https?:\/\/\S+/g, ' ');
      found.push([`/${section}/${id}/`, [...new Set(words(text))].join(' ')]);
    }
  }
  return Object.fromEntries(found);
}
