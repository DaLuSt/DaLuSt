import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { guesses } from '../../src/data/guesses';

it.each(guesses)('$question: has a right answer, a source and a page on this site', ({ options, right, source, more }) => {
  expect(options[right]).toBeDefined();
  expect(new Set(options).size).toBe(options.length);
  expect(source.href).toMatch(/^https:\/\//);
  expect(existsSync(`src/content${more.href.replace(/\/$/, '.md')}`)).toBe(true);
});
