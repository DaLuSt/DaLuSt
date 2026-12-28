/** The log: one GitHub issue with a comment for every step. It decides what has gone out, so nothing is posted twice. */

export interface LogComment {
  body: string;
  user: { login: string } | null;
}
/** `sending` is written before the request. If nothing follows, nobody knows whether LinkedIn took the post, so it is not sent again. */
export type Step = 'sending' | 'posted' | 'failed';
export interface Entry {
  step: Step;
  id: string;
  date: string;
  link?: string;
}

const line = /^(Sending|Posted|Failed) ([a-z0-9-]+) on (\d{4}-\d{2}-\d{2})(?:: (.*))?$/;
const address = /^https:\/\/www\.linkedin\.com\/feed\/update\/urn:li:(?:share|ugcPost|activity):\d+\/$/;

/** Only comments by the workflow and the owner count: anyone can comment on a public issue. */
export function readLog(comments: LogComment[], owner: string): Entry[] {
  const trusted = ['github-actions[bot]', owner.toLowerCase()];
  return comments.flatMap(({ body, user }) => {
    const match = trusted.includes(user?.login.toLowerCase() ?? '') && line.exec(body.split('\n')[0]!.trim());
    if (!match) return [];
    const link = match[4]?.trim() ?? '';
    return [{ step: match[1]!.toLowerCase() as Step, id: match[2]!, date: match[3]!, ...(address.test(link) ? { link } : {}) }];
  });
}

export function logLine(step: Step, id: string, date: string, note = ''): string {
  const name = step[0]!.toUpperCase() + step.slice(1);
  return `${name} ${id} on ${date}${note ? `: ${note.replace(/\s+/g, ' ').trim()}` : ''}`;
}

/** Last step per post, ordered by that step. */
export function lastSteps(entries: Entry[]): Map<string, Step> {
  const steps = new Map<string, Step>();
  for (const { id, step } of entries) {
    steps.delete(id);
    steps.set(id, step);
  }
  return steps;
}
