import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { logLine, readLog, type Entry } from '../../scripts/linkedin/log';
import { ATLAS, parsePost, readQueue, type QueuedPost } from '../../scripts/linkedin/queue';
import { addDays, amsterdam, decide, firstWait, isHoliday, isPostingDay, LONGEST_WAIT, next, secondWait, targetMinute, WAKE_EVERY } from '../../scripts/linkedin/schedule';
import { apiVersion, escapeText, send } from '../../scripts/linkedin/send';

const post = (id: string, more: Partial<QueuedPost> = {}): QueuedPost => ({ id, title: id, order: 1, text: 'Text', entities: [], ...more });
const atlas = (id: string, more: Partial<QueuedPost> = {}) => post(id, { project: ATLAS, ...more });
const posted = (id: string, date = '2027-01-01'): Entry => ({ step: 'posted', id, date });
const link = 'https://www.linkedin.com/feed/update/urn:li:share:123/';
const days = (from: string, count: number) => Array.from({ length: count }, (_, day) => addDays(from, day));

describe('the posts in linkedin/queue', () => {
  const queue = readQueue();
  it('have a place in the queue of their own', () => {
    expect(new Set(queue.map(({ order }) => order)).size).toBe(queue.length);
  });
  it.each(queue.map((item) => [item.id, item] as const))('%s can go out', (_, item) => {
    expect(item.text).not.toMatch(/\*\*|^#+ |\]\(/m); // LinkedIn shows Markdown as it is typed.
    if (item.project) expect(existsSync(`src/content/projects/${item.project}.md`)).toBe(true);
    if (item.date) expect(isHoliday(item.date)).toBe(false);
    // Every post leads to dalust.me, and from there to the project.
    const links = [...item.text.matchAll(/https?:\/\/[^\s)]+/g)].map(([link]) => link);
    expect(links).not.toEqual([]);
    for (const link of links) {
      const [, section, name] = /^https:\/\/dalust\.me\/(projects|insights)\/([a-z0-9-]+)\/$/.exec(link) ?? [];
      expect(section, `${link} is not a project or an article on dalust.me`).toBeDefined();
      expect(readFileSync(`src/content/${section}/${name}.md`, 'utf8')).toMatch(/^status: published\nvisibility: public$/m);
    }
    if (item.article) {
      expect(item.text).toContain(`https://dalust.me/insights/${item.article}/`);
      expect(readFileSync(`src/content/insights/${item.article}.md`, 'utf8')).toMatch(/^status: published\nvisibility: public$/m);
    }
  });
});

describe('parsePost', () => {
  const file = (fields: string, text = 'Text') => `---\n${fields}\n---\n\n${text}\n`;
  it('reads every field', () => {
    expect(parsePost('a-b', file('title: One: two\norder: 3\nproject: x\narticle: y\ndate: 2027-02-01\nhold: later\nsite: after-linkedin\nentities: A-1, B-2'))).toEqual({
      id: 'a-b', title: 'One: two', order: 3, text: 'Text', project: 'x', article: 'y', date: '2027-02-01', hold: 'later', site: 'after-linkedin', entities: ['A-1', 'B-2'],
    });
  });
  it.each([
    ['no title', 'order: 1', 'Text', 'title'],
    ['no order', 'title: A', 'Text', 'order'],
    ['a misspelled field', 'title: A\norder: 1\nhodl: wait', 'Text', 'hodl'],
    ['a field without a value', 'title: A\norder: 1\nhold:', 'Text', 'cannot read'],
    ['a day that does not exist', 'title: A\norder: 1\ndate: 2027-02-30', 'Text', 'real day'],
    ['an unknown moment for the site', 'title: A\norder: 1\nsite: later', 'Text', 'after-linkedin'],
    ['no text', 'title: A\norder: 1', '', 'text'],
    ['too much text', 'title: A\norder: 1', 'x'.repeat(3001), '3001'],
  ])('refuses %s', (_, fields, text, message) => {
    expect(() => parsePost('a', file(fields, text))).toThrow(message);
  });
});

describe('the log', () => {
  const comment = (body: string, login = 'github-actions[bot]') => ({ body, user: { login } });
  it('reads back what the workflow writes', () => {
    const lines = [logLine('sending', 'a-b', '2027-01-04'), `${logLine('posted', 'a-b', '2027-01-04', link)}\n\nThe key runs out.`];
    expect(readLog(lines.map((line) => comment(line)), 'DaLuSt')).toEqual([
      { step: 'sending', id: 'a-b', date: '2027-01-04' },
      { step: 'posted', id: 'a-b', date: '2027-01-04', link },
    ]);
  });
  it('believes the owner and nobody else', () => {
    const line = logLine('posted', 'a', '2027-01-04', 'by hand');
    expect(readLog([comment(line, 'dalust')], 'DaLuSt')).toEqual([{ step: 'posted', id: 'a', date: '2027-01-04' }]);
    expect(readLog([comment(line, 'someone'), { body: line, user: null }], 'DaLuSt')).toEqual([]);
  });
});

describe('the days', () => {
  // The same draws as the Atlas made, checked against its own tool.
  it.each([['2026-12-29', 17 * 60 + 50], ['2027-01-05', 16 * 60 + 43], ['2027-01-12', 16 * 60 + 30]])('%s has its time', (date, minute) => {
    expect(targetMinute(date)).toBe(minute);
  });
  it('are the ones the Atlas drew, with holidays moved', () => {
    expect(days('2026-12-28', 21).filter(isPostingDay)).toEqual(['2027-01-02', '2027-01-03', '2027-01-04', '2027-01-09', '2027-01-13', '2027-01-16']);
  });
  it('are 104 a year, never on a holiday', () => {
    const year = days('2027-01-04', 52 * 7).filter(isPostingDay);
    expect(year).toHaveLength(104);
    expect(year.some(isHoliday)).toBe(false);
  });
  it('knows the Dutch holidays', () => {
    expect(days('2027-01-01', 365).filter(isHoliday)).toEqual([
      '2027-01-01', '2027-03-26', '2027-03-29', '2027-04-27', '2027-05-05', '2027-05-06', '2027-05-17', '2027-12-25', '2027-12-26',
    ]);
    expect(isHoliday('2031-04-26')).toBe(true); // The 27th is a Sunday.
  });
  it('uses the clock of Amsterdam', () => {
    expect(amsterdam(new Date('2027-01-01T23:05:00Z'))).toEqual({ date: '2027-01-02', minute: 5 });
    expect(amsterdam(new Date('2027-07-01T14:00:00Z'))).toEqual({ date: '2027-07-01', minute: 16 * 60 });
  });
});

describe('next', () => {
  const queue = [atlas('atlas-1'), post('own-1'), post('own-2'), atlas('atlas-2'), post('own-3')];
  it('posts about the Atlas at most once in three', () => {
    const log: Entry[] = [];
    for (let i = 0; i < 6; i++) {
      const chosen = next(queue, log, '2027-01-01');
      if (chosen) log.push(posted(chosen.id));
    }
    // atlas-2 waits: only one other post has gone out since atlas-1.
    expect(log.map(({ id }) => id)).toEqual(['own-1', 'own-2', 'atlas-1', 'own-3']);
  });
  it('does not fill up with posts about the Atlas', () => {
    expect(next([atlas('a')], [], '2027-01-01')).toBeUndefined();
  });
  it('gives a date priority, keeps to it, and catches up after a missed day', () => {
    const dated = [post('first'), post('dated', { date: '2027-01-05' })];
    expect(next(dated, [], '2027-01-04')?.id).toBe('first');
    expect(next(dated, [], '2027-01-05')?.id).toBe('dated');
    expect(next(dated, [], '2027-01-06')?.id).toBe('dated');
    expect(next([dated[1]!], [], '2027-01-04')).toBeUndefined();
  });
  it('skips what is held, posted, or perhaps posted, and tries a failure again', () => {
    expect(next([post('a', { hold: 'wait' })], [], '2027-01-01')).toBeUndefined();
    const steps = (...all: Entry['step'][]) => all.map((step): Entry => ({ step, id: 'a', date: '2027-01-01' }));
    expect(next([post('a')], steps('sending', 'posted'), '2027-01-02')).toBeUndefined();
    expect(next([post('a')], steps('sending'), '2027-01-02')).toBeUndefined();
    expect(next([post('a')], steps('sending', 'failed'), '2027-01-02')?.id).toBe('a');
  });
});

describe('decide', () => {
  const queue = [post('a'), post('b')];
  const target = targetMinute('2027-01-02');
  it('waits for the time of the day, and sends nothing from 20:00', () => {
    expect(decide(queue, [], '2027-01-02', target - 1).due).toBe(false);
    expect(decide(queue, [], '2027-01-02', target)).toMatchObject({ due: true, id: 'a' });
    expect(decide(queue, [], '2027-01-02', 20 * 60 - 1)).toMatchObject({ due: true, id: 'a' });
    expect(decide(queue, [], '2027-01-02', 20 * 60).due).toBe(false);
    expect(decide(queue, [], '2027-01-02', 23 * 60).due).toBe(false);
  });
  it('knows how long it is until the post of today', () => {
    expect(decide(queue, [], '2027-01-02', target - 90)).toMatchObject({ due: false, wait: 90 });
    expect(decide(queue, [], '2027-01-05', target - 90).wait).toBeUndefined();
    expect(decide(queue, [{ step: 'posted', id: 'a', date: '2027-01-02' }], '2027-01-02', target - 90).wait).toBeUndefined();
  });
  it('sends the post once two jobs have waited, for every start in the eleven hours before its time', () => {
    for (let start = 0; start < 20 * 60; start++) {
      const first = firstWait(decide(queue, [], '2027-01-02', start).wait);
      const second = secondWait(decide(queue, [], '2027-01-02', start + first).wait);
      expect(Math.max(first, second)).toBeLessThanOrEqual(LONGEST_WAIT);
      expect(decide(queue, [], '2027-01-02', start + first + second).due, `start ${start}`).toBe(start >= target - 2 * LONGEST_WAIT);
    }
  });
  it.each(['posted', 'failed', 'sending'] as const)('does nothing more on a day that has "%s"', (step) => {
    expect(decide(queue, [{ step, id: 'a', date: '2027-01-02' }], '2027-01-02', target).due).toBe(false);
  });
  it('keeps to the posting days, unless a post has that date', () => {
    expect(decide(queue, [], '2027-01-05', 19 * 60).due).toBe(false);
    expect(decide([post('a', { date: '2027-01-05' })], [], '2027-01-05', 19 * 60).due).toBe(true);
    expect(decide([post('a', { date: '2027-01-01' })], [], '2027-01-01', 19 * 60).due).toBe(false);
  });
  it('keeps a missed date for the next posting day', () => {
    const missed = [post('a', { date: '2027-01-04' })];
    expect(decide(missed, [], '2027-01-05', 19 * 60).due).toBe(false);
    expect(decide(missed, [], '2027-01-09', 19 * 60)).toMatchObject({ due: true, id: 'a' });
  });
  it('sends every post once in a year of real runs', () => {
    const many = Array.from({ length: 60 }, (_, i) => (i % 2 ? post(`own-${i}`) : atlas(`atlas-${i}`)));
    const log: Entry[] = [];
    for (const date of days('2027-01-04', 364)) {
      for (let hour = 14; hour < 19; hour++) {
        for (let minute = 0; minute < 60; minute += WAKE_EVERY) {
          const local = amsterdam(new Date(`${date}T${hour}:${String(minute).padStart(2, '0')}:00Z`));
          const { id } = decide(many, log, local.date, local.minute);
          if (!id) continue;
          expect(local.minute).toBeLessThan(20 * 60);
          log.push(posted(id, date));
        }
      }
    }
    expect(new Set(log.map(({ id }) => id)).size).toBe(log.length);
    expect(log.filter(({ id }) => id.startsWith('own'))).toHaveLength(30);
    expect(log.filter(({ id }) => id.startsWith('atlas'))).toHaveLength(15);
  });
});

describe('send', () => {
  const key = { token: 'secret-token', author: 'urn:li:person:abc', expires: '2027-02-01' };
  const now = new Date('2027-01-02T17:00:00Z');
  const answer = (status: number, id?: string) => vi.fn<typeof fetch>(async () => new Response(null, { status, headers: id ? { 'x-restli-id': id } : {} }));
  it('sends the text as a public post and returns the link', async () => {
    const request = answer(201, 'urn:li:share:123');
    expect(await send('Hi (all) #data', key, now, request)).toEqual({ step: 'posted', link });
    const [url, init] = request.mock.calls[0]!;
    expect(url).toBe('https://api.linkedin.com/rest/posts');
    expect(new Headers(init!.headers).get('linkedin-version')).toBe('202612');
    expect(JSON.parse(init!.body as string)).toMatchObject({ author: key.author, commentary: 'Hi \\(all\\) #data', visibility: 'PUBLIC' });
  });
  it.each([
    ['no key', { ...key, token: '' }],
    ['no author', { ...key, author: '' }],
    ['an expired key', { ...key, expires: '2027-01-01' }],
    ['an unreadable date', { ...key, expires: 'soon' }],
  ])('sends nothing with %s', async (_, wrong) => {
    const request = answer(201);
    expect((await send('Text', wrong, now, request)).step).toBe('failed');
    expect(request).not.toHaveBeenCalled();
  });
  it.each([[401, 'failed'], [422, 'failed'], [429, 'failed'], [500, 'unknown'], [201, 'unknown']] as const)('%s without a link is "%s"', async (status, step) => {
    const result = await send('Text', key, now, answer(status));
    expect(result.step).toBe(step);
    expect(JSON.stringify(result)).not.toContain(key.token);
  });
  it('does not call a lost connection a failure', async () => {
    const lost = vi.fn<typeof fetch>(async () => Promise.reject(new Error('timeout')));
    expect((await send('Text', key, now, lost)).step).toBe('unknown');
  });
  it('escapes what LinkedIn reserves, but keeps hashtags', () => {
    expect(escapeText('#data a_b *c* #459 x#y')).toBe('#data a\\_b \\*c\\* \\#459 x\\#y');
    expect(apiVersion(new Date('2027-03-31T00:00:00Z'))).toBe('202702');
  });
});

describe('the workflow', () => {
  const workflow = readFileSync('.github/workflows/linkedin.yml', 'utf8');
  const [decideJob, postJob] = workflow.split('\n  post:\n') as [string, string];
  it('gives the key to one step only', () => {
    expect(decideJob).not.toContain('secrets.');
    expect(decideJob).not.toContain('environment:');
    expect(workflow.match(/secrets\./g)).toHaveLength(2);
    expect(postJob).toContain('environment: linkedin\n');
    expect(postJob).not.toMatch(/npm|npx/);
  });
  it('cannot be started by a pull request or a push, and needs the switch', () => {
    expect(workflow).not.toMatch(/^ {2}(pull_request|push|pull_request_target|issues|issue_comment):\s*$/m);
    expect(postJob).toContain("vars.LINKEDIN_ENABLED == 'true'");
    expect(workflow).toContain('default: true');
  });
  it('checks the day and the time again just before it sends', () => {
    expect(postJob).toContain('run.ts check "$ID" comments.json "$DAY"');
  });
  it('reads the queue and the log again after waiting', () => {
    const wait = decideJob.slice(decideJob.indexOf("Wait for today's time"), decideJob.indexOf('Is a post due?'));
    expect(wait.indexOf('git pull')).toBeGreaterThan(wait.indexOf('sleep'));
    expect(wait.indexOf('> comments.json')).toBeGreaterThan(wait.indexOf('sleep'));
    expect(workflow.match(/ref: main$/gm)).toHaveLength(3);
    const limits = [...decideJob.matchAll(/timeout-minutes: (\d+)/g)].map(([, minutes]) => Number(minutes));
    expect(limits).toHaveLength(2);
    for (const minutes of limits) expect(minutes).toBeGreaterThan(LONGEST_WAIT);
  });
  it('goes on when there was no first wait, and stops when the run is cancelled', () => {
    expect(decideJob).toContain('needs: wait\n    if: ${{ !cancelled() && ');
    expect(postJob).toContain("if: ${{ !cancelled() && needs.decide.result == 'success' && needs.decide.outputs.due == 'true' && ");
  });
  it('writes to the log before it sends', () => {
    expect(postJob.indexOf('Log the start')).toBeLessThan(postJob.indexOf('name: Send'));
  });
});
