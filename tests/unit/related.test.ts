import { expect, it } from 'vitest';
import { relatedProjects } from '../../src/services/content/related';

const item = (slug: string, ...categories: string[]) => ({ slug, categories });
const a = item('a', 'x', 'y');
const all = [a, item('b', 'z'), item('c', 'x'), item('d', 'x', 'y'), item('e', 'y')];

it('gives other items that share a category, closest first', () => {
  expect(relatedProjects(a, all, 5).map(({ slug }) => slug)).toEqual(['d', 'c', 'e']);
});
it('keeps to the limit', () => {
  expect(relatedProjects(a, all)).toHaveLength(2);
});
