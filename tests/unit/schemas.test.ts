import { z } from 'astro/zod';
import { describe, expect, it } from 'vitest';
import { experienceSchema } from '../../src/schemas/experience';
import { projectSchema } from '../../src/schemas/project';
import { isPublic } from '../../src/schemas/publication';
import { skillSchema } from '../../src/schemas/skill';

const schema = projectSchema(z.string());
const project = {
  title: 'Title',
  question: 'Why?',
  description: 'Description',
  categories: ['A'],
  technologies: ['B'],
  role: 'Maintainer',
  status: 'published',
  visibility: 'public',
  order: 1,
  demo: 'https://example.com/',
};
const without = (key: keyof typeof project) => Object.fromEntries(Object.entries(project).filter(([k]) => k !== key));

describe('publication', () => {
  it.each([
    ['published', 'public', true],
    ['draft', 'public', false],
    ['archived', 'public', false],
    ['published', 'private', false],
    ['draft', 'private', false],
  ] as const)('%s and %s: public is %s', (status, visibility, expected) => {
    expect(isPublic({ status, visibility })).toBe(expected);
  });
});

describe('project schema', () => {
  it('accepts a complete project, not featured unless asked', () => {
    expect(schema.parse(project).featured).toBe(false);
  });
  it.each(['status', 'visibility'] as const)('has no default for %s', (key) => {
    expect(schema.safeParse(without(key)).success).toBe(false);
  });
  it('needs alternative text for a cover', () => {
    expect(schema.safeParse({ ...project, cover: 'a.png' }).success).toBe(false);
    expect(schema.safeParse({ ...project, cover: 'a.png', coverAlt: 'A' }).success).toBe(true);
  });
  it('needs somewhere to link to, over https', () => {
    expect(schema.safeParse(without('demo')).success).toBe(false);
    expect(schema.safeParse({ ...project, demo: 'http://example.com/' }).success).toBe(false);
  });
  it('rejects unknown fields, so that a typing error is noticed', () => {
    expect(schema.safeParse({ ...project, visibilty: 'private' }).success).toBe(false);
  });
});

describe('experience schema', () => {
  it('has no room for employers or dates', () => {
    const entry = { title: 'A', kind: 'work', status: 'published', visibility: 'public', order: 1 };
    expect(experienceSchema.safeParse(entry).success).toBe(true);
    expect(experienceSchema.safeParse({ ...entry, organization: 'B' }).success).toBe(false);
    expect(experienceSchema.safeParse({ ...entry, startDate: '2020-01-01' }).success).toBe(false);
  });
});

describe('skill schema', () => {
  const group = { title: 'A', kind: 'skill', items: ['B'], status: 'published', visibility: 'public', order: 1 };
  it('accepts a group without projects', () => {
    expect(skillSchema.parse(group).projects).toEqual([]);
  });
  it('needs at least one item and has no room for a level', () => {
    expect(skillSchema.safeParse({ ...group, items: [] }).success).toBe(false);
    expect(skillSchema.safeParse({ ...group, level: 5 }).success).toBe(false);
  });
});
