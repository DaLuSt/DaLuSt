import { describe, expect, it } from 'vitest';
import { changes, possible, route, type Answers } from '../../src/components/projects/decision';
import tree from '../../src/data/da-adr-0006.json';

const all = Object.keys(tree.outcomes).sort();

/** Every complete set of answers, with its outcome. */
function walk(answers: Answers = {}): { answers: Answers; outcome: string; questions: string[] }[] {
  const { questions, outcome } = route(tree, answers);
  if (outcome) return [{ answers, outcome, questions }];
  return ['yes', 'no'].flatMap((answer) => walk({ ...answers, [questions.at(-1)!]: answer }));
}
const routes = walk();

describe('the decision to try', () => {
  it('reaches every outcome, after five questions at most', () => {
    expect(routes.map(({ outcome }) => outcome).sort()).toEqual(all);
    expect(Math.max(...routes.map(({ questions }) => questions.length))).toBe(5);
  });
  // The same facts, run through the program of the Architecture Knowledge Graph, version 0.6.0 of the tree.
  it.each([
    [{ q1: 'no' }, 'current-state'],
    [{ q1: 'yes', q2: 'yes' }, 'bitemporal'],
    [{ q1: 'yes', q2: 'no', q3: 'yes', q4: 'no' }, 'scd2'],
    [{ q1: 'yes', q2: 'no', q3: 'no', q5: 'yes', q7: 'yes' }, 'event-sourcing'],
    [{ q1: 'yes', q2: 'no', q3: 'no', q5: 'no', q6: 'no' }, 'audit'],
  ])('%o leads to %s', (answers, outcome) => {
    expect(route(tree, answers as Answers).outcome).toBe(outcome);
  });
  it('drops options with every answer, and ignores answers that are off the route', () => {
    expect(possible(tree, {}).sort()).toEqual(all);
    expect(possible(tree, { q1: 'yes', q2: 'no' })).toHaveLength(6);
    expect(possible(tree, { q1: 'no', q2: 'yes' })).toEqual(['current-state']);
  });
  it('says what another answer would lead to', () => {
    expect(changes(tree, { q1: 'yes', q2: 'no', q3: 'yes', q4: 'yes' }).map(({ question, answer, outcomes }) => [question, answer, outcomes.length])).toEqual([
      ['q1', 'no', 1],
      ['q2', 'yes', 1],
      ['q3', 'no', 4],
      ['q4', 'no', 1],
    ]);
  });
});
