import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { words } from '../../src/data/words';

it.each(words)('$word: has an address of its own and a public page behind it', ({ id, word, meanings, more }) => {
  expect(id).toBe(word.toLowerCase().replaceAll(' ', '-'));
  expect(words.filter((other) => other.id === id)).toHaveLength(1);
  expect(meanings[0]).not.toBe(meanings[1]);
  const page = readFileSync(`src/content${more.href.replace(/\/$/, '.md')}`, 'utf8');
  expect(page).toMatch(/^status: published$/m);
  expect(page).toMatch(/^visibility: public$/m);
  const title = /^title: *(["']?)(.+)\1$/m.exec(page)![2]!;
  expect(more.title.replace(/[“”’]/g, '')).toBe(title.replace(/[“”’'"]/g, ''));
});
