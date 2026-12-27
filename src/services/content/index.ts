/**
 * The only module that reads content. Pages and components import from here, never from `astro:content`,
 * so that another source can replace it and nothing can skip the publication filter.
 */
import { getCollection, render, type CollectionEntry } from 'astro:content';
import { isPublic } from '../../schemas/publication';
import { relatedProjects } from './related';

export type Project = CollectionEntry<'projects'>['data'] & { slug: string };
export type Experience = CollectionEntry<'experience'>['data'] & { slug: string };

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

export async function getExperience(): Promise<Experience[]> {
  const entries = await getCollection('experience', ({ data }) => isPublic(data));
  return entries.map(({ id, data }) => ({ ...data, slug: id })).sort(byOrder);
}
