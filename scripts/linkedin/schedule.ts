/**
 * Decides whether a post is due and which one. No clock and no network, so every rule can be tested.
 * The days and times are the ones the Data Initiatives Atlas used: every Saturday and one other weekday, between 16:00 and
 * 20:00 in Amsterdam. They are drawn from a hash of the week and the date, so every run agrees without storing anything.
 */
import { createHash } from 'node:crypto';
import { lastSteps, type Entry } from './log.ts';
import { ATLAS, type QueuedPost } from './queue.ts';

const START = 16 * 60;
const END = 20 * 60;
/** Minutes between two runs of the workflow. The last draw leaves room for one more run before 20:00. */
export const WAKE_EVERY = 15;
const SATURDAY = 6;
/** One post in three is about the Atlas: after one, at least this many others go first. */
export const OTHERS_FIRST = 2;

const DAY = 86_400_000;
const utc = (date: string) => new Date(`${date}T00:00:00Z`);
const iso = (time: number) => new Date(time).toISOString().slice(0, 10);
export const addDays = (date: string, days: number) => iso(utc(date).getTime() + days * DAY);
const weekday = (date: string) => utc(date).getUTCDay();
const draw = (seed: string, size: number) => Number(BigInt(`0x${createHash('sha256').update(seed).digest('hex')}`) % BigInt(size));

/** Nothing goes out on schedule before 16:00 or from 20:00, however late GitHub starts a run. */
export const inWindow = (minute: number) => minute >= START && minute < END;

/** GitHub stops a job after six hours, so one job waits at most this many minutes for the time of the day. */
export const LONGEST_WAIT = 330;

/** Two jobs in a row wait up to eleven hours: the first takes what is too long for the second. */
export const firstWait = (wait = 0) => (wait > LONGEST_WAIT && wait <= 2 * LONGEST_WAIT ? wait - LONGEST_WAIT : 0);
export const secondWait = (wait = 0) => (wait <= LONGEST_WAIT ? wait : 0);

/** Minute of the day from which that day's post may go out: 16:00 to 19:44. */
export const targetMinute = (date: string) => START + draw(`${date}|`, END - WAKE_EVERY - START);

function isoWeek(date: string): string {
  const thursday = addDays(date, 4 - (weekday(date) || 7));
  const year = thursday.slice(0, 4);
  const week = 1 + Math.floor((utc(thursday).getTime() - utc(`${year}-01-01`).getTime()) / DAY / 7);
  return `${year}-W${String(week).padStart(2, '0')}`;
}

function easter(year: number): string {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const g = Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3);
  const h = (19 * a + b - Math.floor(b / 4) - g + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const days = h + l - 7 * m + 114;
  return iso(Date.UTC(year, Math.floor(days / 31) - 1, (days % 31) + 1));
}

/** Dutch public holidays. Easter Sunday and Whit Sunday are left out: a Sunday is never drawn. */
export function isHoliday(date: string): boolean {
  const year = date.slice(0, 4);
  const sunday = easter(Number(year));
  const kingsDay = weekday(`${year}-04-27`) === 0 ? '04-26' : '04-27';
  const fixed = ['01-01', kingsDay, '05-05', '12-25', '12-26'];
  return fixed.includes(date.slice(5)) || [-2, 1, 39, 50].some((days) => addDays(sunday, days) === date);
}

const isDrawn = (date: string) => weekday(date) === SATURDAY || weekday(date) === 1 + draw(`week ${isoWeek(date)}|`, 5);

/** A drawn day that is a holiday moves to the next free day, a Sunday included. */
export function isPostingDay(date: string): boolean {
  if (isHoliday(date)) return false;
  if (isDrawn(date)) return true;
  for (let back = 1; back < 8; back++) {
    const earlier = addDays(date, -back);
    if (!isDrawn(earlier) || !isHoliday(earlier)) continue;
    let moved = addDays(earlier, 1);
    while (isHoliday(moved) || isDrawn(moved)) moved = addDays(moved, 1);
    if (moved === date) return true;
  }
  return false;
}

export const clock = (minute: number) => `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;

/** The date and minute in Amsterdam, summer and winter. */
export function amsterdam(now: Date): { date: string; minute: number } {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Amsterdam', dateStyle: 'short', timeStyle: 'short', hourCycle: 'h23' })
      .formatToParts(now)
      .map(({ type, value }) => [type, value]),
  );
  return { date: `${parts['year']}-${parts['month']}-${parts['day']}`, minute: Number(parts['hour']) * 60 + Number(parts['minute']) };
}

/** Posts that may still go out: not held, and not sent or being sent according to the log. */
export function waiting(queue: QueuedPost[], log: Entry[]): QueuedPost[] {
  const steps = lastSteps(log);
  return queue.filter(({ id, hold }) => !hold && (steps.get(id) ?? 'failed') === 'failed');
}

/** The next post. One with a date goes on that day, and first on the next posting day if it was missed. The others go by order, at most one in three about the Atlas. */
export function next(queue: QueuedPost[], log: Entry[], date: string): QueuedPost | undefined {
  const open = waiting(queue, log);
  const dated = open.filter((post) => post.date && post.date <= date).sort((a, b) => a.date!.localeCompare(b.date!));
  if (dated[0]) return dated[0];
  const free = open.filter((post) => !post.date);
  const isAtlas = (post: QueuedPost | undefined) => post?.project === ATLAS;
  const sent = [...lastSteps(log)].filter(([, step]) => step !== 'failed').map(([id]) => queue.find((post) => post.id === id));
  const othersSince = sent.length - 1 - sent.findLastIndex(isAtlas);
  const atlas = othersSince >= OTHERS_FIRST ? free.find(isAtlas) : undefined;
  return atlas ?? free.find((post) => !isAtlas(post));
}

export interface Decision {
  due: boolean;
  id?: string;
  reason: string;
  /** Minutes until today's post is due. */
  wait?: number;
}

export function decide(queue: QueuedPost[], log: Entry[], date: string, minute: number): Decision {
  const no = (reason: string): Decision => ({ due: false, reason });
  if (isHoliday(date)) return no('A public holiday: nothing goes out today.');
  // On any other day only a post with exactly that date goes out. One that was missed waits for a posting day.
  const post = isPostingDay(date) ? next(queue, log, date) : waiting(queue, log).find((item) => item.date === date);
  if (!post && !isPostingDay(date)) return no('Not a posting day.');
  if (log.some((entry) => entry.date === date)) return no('There was a post or an attempt today already.');
  if (!post) {
    return no(waiting(queue, log).length ? 'Only posts about the Atlas or for a later date are left. Add other posts first.' : 'The queue is empty.');
  }
  const target = targetMinute(date);
  const wait = target - minute;
  if (wait > 0) return { ...no(`Too early: today's time is ${clock(target)}.`), wait };
  // GitHub can start a run hours late. Then the post waits for the next posting day.
  if (!inWindow(minute)) return no(`Too late: nothing goes out from ${clock(END)}.`);
  return { due: true, id: post.id, reason: `Today's time, ${clock(target)}, has passed.` };
}
