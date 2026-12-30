/**
 * Geometry for the opening drawing: tangled lines that settle into one even lane per project.
 * The result depends only on its input, so every build draws the same picture.
 */

/** More lines than this no longer read as order. Further projects appear in the list only. */
export const MAX_STRANDS = 5;

export interface Drawing {
  width: number;
  height: number;
  /** Where the lanes are even. */
  settleAt: number;
  /** Number of loops in each line. */
  loops: number;
}

export const WIDE: Drawing = { width: 900, height: 340, settleAt: 700, loops: 3.4 };
export const NARROW: Drawing = { width: 360, height: 210, settleAt: 270, loops: 2.4 };

const POINTS = 240;

/** Rises from 0 to 1 without a visible start or end. */
const smooth = (t: number) => t * t * t * (t * (6 * t - 15) + 10);

/** Vertical centre of a lane, as a fraction of the height. */
export const lane = (index: number, count: number) => (index + 0.5) / count;

/** `pulled` goes from 0, the tangle, to 1, straight lanes. The lines straighten from their ends on the right, as threads do when you pull them. */
export function strandPath(index: number, count: number, { width, height, settleAt, loops }: Drawing, pulled = 0): string {
  // These values were chosen together: other combinations give kinks, which the unit test reports.
  const turn = index % 2 ? 1 : -1;
  const phase = index * 1.9;
  const pitch = loops + index * 0.31;
  const points: [number, number][] = [];

  for (let i = 0; i <= POINTS; i++) {
    const t = i / POINTS;
    // Rounding can lift the result just above 1, and the root of a negative number would erase the line.
    const order = Math.min(1, smooth(Math.min(1, Math.max(0, (t - 0.5 + pulled) / 0.5))));
    // Loops on top of a slow wave. They shrink faster than the wave, which prevents kinks near the lanes.
    const angle = turn * t * pitch * 2 * Math.PI + phase;
    const radius = (1 - order) ** 1.5 * (0.8 + 0.2 * Math.sin(t * 9 + phase));
    const wave = 0.5 + 0.22 * Math.sin(t * 5.2 + phase * 1.4);
    const x = t * settleAt + radius * settleAt * 0.12 * Math.sin(angle);
    const y = height * (wave * (1 - order) + lane(index, count) * order + radius * 0.24 * Math.cos(angle));
    points.push([x, y]);
  }

  const line = points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L');
  return `M${line}H${width}`;
}
