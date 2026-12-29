import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checked, sources } from '../../scripts/figures';
import data from '../../src/data/figures.json';

const figures = (value: number, date = '2026-12-29') => ({ date, figures: [{ value, label: 'things' }, { value: 0, label: 'approved' }] });

describe('checked', () => {
  it('accepts normal changes', () => {
    expect(checked(figures(90), figures(100))).toEqual(figures(90));
    expect(checked(figures(5))).toEqual(figures(5));
  });
  it.each([
    ['a first figure that halves', figures(40), figures(100)],
    ['nothing at all', figures(0), undefined],
    ['a count that is not a number', figures(undefined as unknown as number), undefined],
    ['a missing date', figures(5, 'undefined'), undefined],
  ])('refuses %s', (_, next, old) => {
    expect(() => checked(next, old)).toThrow();
  });
});

it('leaves budget laws out of LexScope and counts what is still on its way', () => {
  const item = (origin: string, phase: string, kind = 'wet') => ({ origin, kind, status: { phase } });
  const dossiers = [item('nl', 'ingediend'), item('nl', 'in werking'), item('eu', 'voorstel'), item('nl', 'ingediend', 'begrotingswet')];
  const result = sources['lexscope']!.read({ generated: '2026-12-29T11:21:26+00:00', dossiers });
  expect(result.date).toBe('2026-12-29');
  expect(result.figures.map(({ value }) => value)).toEqual([3, 2, 1, 2]);
});

it('every published project has figures, and every figure belongs to a project', () => {
  const projects = readdirSync('src/content/projects')
    .filter((name) => name.endsWith('.md') && /^status: published$/m.test(readFileSync(`src/content/projects/${name}`, 'utf8')))
    .map((name) => name.slice(0, -3));
  expect(Object.keys(sources).sort()).toEqual(projects.sort());
  expect(Object.keys(data.projects).sort()).toEqual(projects);
  for (const project of Object.values(data.projects)) expect(project.figures).toHaveLength(4);
});
