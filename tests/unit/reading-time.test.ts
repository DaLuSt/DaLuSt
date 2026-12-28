import { expect, it } from 'vitest';
import { readingTime } from '../../src/services/content/reading-time';

it('counts 200 words a minute, and at least one minute', () => {
  expect(readingTime('')).toBe(1);
  expect(readingTime('word '.repeat(600))).toBe(3);
});
it('leaves out the addresses of links', () => {
  expect(readingTime('[word](https://example.com/a/b/c/d/e/f) '.repeat(400))).toBe(2);
});
