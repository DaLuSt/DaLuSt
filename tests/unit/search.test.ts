import { describe, expect, it } from 'vitest';
import { matches, words } from '../../src/components/common/search';

describe('words', () => {
  it('ignores capitals, accents and punctuation', () => {
    expect(words('Curaçao’s “Directive” 2014/55/EU')).toEqual(['curacao', 's', 'directive', '2014', '55', 'eu']);
    expect(words(' … ')).toEqual([]);
  });
});

describe('matches', () => {
  const text = words('Who said that data governance starts in Curaçao?');
  it.each(['governance', 'GOV data', 'curacao', 'Curaçao', 'data-gov', '', '  '])('finds "%s"', (query) => expect(matches(query, text)).toBe(true));
  it.each(['ai', 'data road', 'overnance'])('does not find "%s"', (query) => expect(matches(query, text)).toBe(false));
});
