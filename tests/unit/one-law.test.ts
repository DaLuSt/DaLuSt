import { expect, it } from 'vitest';
import { court, deadline, neverArrived, stops } from '../../src/data/one-law';

const months = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / (30.44 * 24 * 3600 * 1000);

it('puts the steps in order, each with a source', () => {
  const dates = stops.map(({ date }) => date);
  expect(dates).toEqual([...new Set(dates)].sort());
  for (const { sources } of [...stops, court, neverArrived]) {
    expect(sources.length).toBeGreaterThan(0);
    for (const { href } of sources) expect(new URL(href).protocol).toBe('https:');
  }
});

it('names periods that follow from the dates', () => {
  const date = (title: string) => stops.find((stop) => stop.title === title)!.date;
  expect(Math.round(months(date('A plan'), date('It applies')))).toBe(5 * 12 + 8);
  expect(Math.round(months(deadline, date('It applies')))).toBe(22);
  expect(months(deadline, date('The bill arrives'))).toBeCloseTo(7.5, 1);
  expect(months(date('“More time than expected”'), deadline)).toBeGreaterThan(8);
  expect(Date.parse(deadline) - Date.parse(date('One day to go'))).toBe(24 * 3600 * 1000);
});
