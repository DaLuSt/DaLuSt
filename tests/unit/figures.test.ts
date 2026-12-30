import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checked, readActivity, sources } from '../../scripts/figures';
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

describe('readActivity', () => {
  const commit = (name: string, date: string, type = 'User') => ({ author: { type }, commit: { author: { name }, committer: { date } } });
  const release = (name: string, more = {}) => ({ name, tag_name: 'v1', published_at: '2026-12-25T14:18:48Z', html_url: 'https://github.com/a/b/releases/tag/v1', draft: false, prerelease: false, ...more });
  const commits = [commit('github-actions[bot]', '2026-12-30T05:00:00Z'), commit('dependabot', '2026-12-29T05:00:00Z', 'Bot'), commit('Claude', '2026-12-28T05:00:00Z')];

  it('skips scheduled bots, drafts and previews', () => {
    expect(readActivity('a/b', commits, [release('Draft', { draft: true }), release('Beta', { prerelease: true }), release('Version 1.0.')])).toEqual({
      changed: '2026-12-28',
      release: { name: 'Version 1.0', date: '2026-12-25', url: 'https://github.com/a/b/releases/tag/v1' },
    });
  });
  it('uses the tag of a release without a name, and does without releases', () => {
    expect(readActivity('a/b', commits, [release('')]).release?.name).toBe('v1');
    expect(readActivity('a/b', commits, [])).toEqual({ changed: '2026-12-28' });
  });
  it('refuses a list with only bots, and links to somewhere else', () => {
    expect(() => readActivity('a/b', commits.slice(0, 2), [])).toThrow();
    expect(() => readActivity('a/b', commits, [release('x', { html_url: 'https://example.com/' })])).toThrow();
  });
});

it('every published project has figures, and every figure belongs to a project', () => {
  const projects = readdirSync('src/content/projects')
    .filter((name) => name.endsWith('.md') && /^status: published$/m.test(readFileSync(`src/content/projects/${name}`, 'utf8')))
    .map((name) => name.slice(0, -3));
  expect(Object.keys(sources).sort()).toEqual(projects.sort());
  expect(Object.keys(data.projects).sort()).toEqual(projects);
  for (const project of Object.values(data.projects)) {
    expect(project.figures).toHaveLength(4);
    expect(project.activity.changed).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  }
});
