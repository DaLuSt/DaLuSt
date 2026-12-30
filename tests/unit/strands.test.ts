import { describe, expect, it } from 'vitest';
import { lane, MAX_STRANDS, NARROW, strandPath, WIDE } from '../../src/components/home/strands';

const drawing = WIDE;

/** The y value at which a line ends. */
const end = (path: string) => Number(path.replace(/H[\d.]+$/, '').split(' ').at(-1));

/** The largest change of direction between two segments, in degrees. */
function sharpestTurn(path: string): number {
  const points = path.replace(/^M|H[\d.]+$/g, '').split('L').map((point) => point.split(' ').map(Number) as [number, number]);
  const angles = points.slice(1).map(([x, y], i) => Math.atan2(y - points[i]![1], x - points[i]![0]));
  const turns = angles.slice(1).map((angle, i) => {
    const turn = Math.abs(angle - angles[i]!);
    return Math.min(turn, 2 * Math.PI - turn);
  });
  return (Math.max(...turns) * 180) / Math.PI;
}

describe('strands', () => {
  it.each(Array.from({ length: MAX_STRANDS }, (_, i) => i + 1))('gives %i project(s) an even lane each', (count) => {
    for (let i = 0; i < count; i++) {
      expect(end(strandPath(i, count, drawing))).toBeCloseTo(lane(i, count) * drawing.height, 0);
    }
  });
  it.each([
    ['wide', WIDE],
    ['narrow', NARROW],
  ])('has no kinks in the %s drawing, for any number of projects', (_, size) => {
    for (let count = 1; count <= MAX_STRANDS; count++) {
      for (let i = 0; i < count; i++) {
        expect(sharpestTurn(strandPath(i, count, size)), `line ${i + 1} of ${count}`).toBeLessThan(35);
      }
    }
  });
  it('has complete lines at every step while they are pulled, and straight lanes at the end', () => {
    for (const size of [WIDE, NARROW]) {
      for (let count = 1; count <= MAX_STRANDS; count++) {
        for (let i = 0; i < count; i++) {
          for (let step = 0; step <= 100; step++) expect(strandPath(i, count, size, step / 100)).not.toContain('NaN');
          const heights = new Set(strandPath(i, count, size, 1).replace(/^M|H[\d.]+$/g, '').split('L').map((point) => point.split(' ')[1]));
          expect([...heights].map(Number)).toEqual([expect.closeTo(lane(i, count) * size.height, 1)]);
        }
      }
    }
  });
  it('draws the same line on every build', () => {
    expect(strandPath(1, 4, drawing)).toBe(strandPath(1, 4, drawing));
  });
  it('gives every project its own line', () => {
    const paths = Array.from({ length: MAX_STRANDS }, (_, i) => strandPath(i, MAX_STRANDS, drawing));
    expect(new Set(paths).size).toBe(MAX_STRANDS);
  });
});
