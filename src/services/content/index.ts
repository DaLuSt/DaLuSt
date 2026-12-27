/**
 * The only module that reads content. Pages and components import from here, never from `astro:content`,
 * so that another source can replace it and nothing can skip the publication filter.
 */
import { getCollection, render, type CollectionEntry } from 'astro:content';
import { isPublic } from '../../schemas/publication';
import { relatedProjects } from './related';

export type Project = CollectionEntry<'projects'>['data'] & { slug: string };
type WithProjects<Data> = Omit<Data, 'projects'> & { slug: string; projects: Project[] };
export type Experience = WithProjects<CollectionEntry<'experience'>['data']>;
export type SkillGroup = WithProjects<CollectionEntry<'skills'>['data']>;

const byOrder = (a: { order: number }, b: { order: number }) => a.order - b.order;

export async function getProjects(): Promise<Project[]> {
  const entries = await getCollection('projects', ({ data }) => isPublic(data));
  return entries.map(({ id, data }) => ({ ...data, slug: id })).sort(byOrder);
}

export async function getFeaturedProjects(): Promise<Project[]> {
  return (await getProjects()).filter((project) => project.featured);
}

/** One entry per project page: the project, its text, and other projects that share a category. */
export async function getProjectPages() {
  const projects = await getProjects();
  const entries = await getCollection('projects', ({ data }) => isPublic(data));
  return Promise.all(
    projects.map(async (project) => {
      const { Content } = await render(entries.find(({ id }) => id === project.slug)!);
      return { project, Content, related: relatedProjects(project, projects) };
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

export async function getSkills(): Promise<SkillGroup[]> {
  const entries = await getCollection('skills', ({ data }) => isPublic(data));
  const find = await projectFinder();
  return entries.map(({ id, data }) => ({ ...data, slug: id, projects: find(data.projects, id) })).sort(byOrder);
}
