/**
 * The commands of .github/workflows/linkedin.yml. See docs/linkedin.md.
 *
 *   queue [comments.json]        what is waiting, and in which order it goes out
 *   first-wait <comments.json>   minutes the first job waits for today's post, 0 if there is nothing to wait for
 *   wait <comments.json>         the same for the second job
 *   decide <comments.json>       is a post due now?
 *   check <id> <comments.json> <date>   stops if the post was sent already, it is too late, or its article is not live
 *   send <id> <date>             sends the post and writes the line for the log to result.md
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { logLine, readLog, type Entry, type LogComment } from './log.ts';
import { readQueue, type QueuedPost } from './queue.ts';
import { addDays, amsterdam, clock, decide, firstWait, inWindow, isPostingDay, next, secondWait, targetMinute, waiting } from './schedule.ts';
import { daysLeft, send } from './send.ts';

const env = (name: string) => process.env[name]?.trim() ?? '';
const write = (variable: string, text: string) => {
  if (env(variable)) appendFileSync(env(variable), `${text}\n`);
};
const readComments = (file: string | undefined): Entry[] =>
  file ? readLog(JSON.parse(readFileSync(file, 'utf8')) as LogComment[], env('OWNER') || 'DaLuSt') : [];

const [command, ...args] = process.argv.slice(2);
const queue = readQueue();
const { date, minute } = amsterdam(new Date());
/** Only Daan can start a run by hand. Then the day and the time do not count. */
const manual = env('GITHUB_EVENT_NAME') === 'workflow_dispatch';

function find(id: string | undefined): QueuedPost {
  const post = queue.find((item) => item.id === id);
  if (!post) throw new Error(`"${id}" is not in the queue`);
  return post;
}

/** The coming posting days with the post that would go out, as if everything succeeds. */
function forecast(log: Entry[]): string[] {
  const lines: string[] = [];
  const plan = [...log];
  for (let day = 0; day < 120 && lines.length < 12; day++) {
    const on = addDays(date, day);
    const { id } = decide(queue, plan, on, targetMinute(on));
    if (!id || (day === 0 && minute >= targetMinute(on) && !inWindow(minute))) continue;
    plan.push({ step: 'posted', id, date: on });
    lines.push(`${on} from ${clock(targetMinute(on))}  ${find(id).title}`);
  }
  return lines;
}

switch (command) {
  case 'queue': {
    const log = readComments(args[0]);
    const planned = forecast(log);
    const held = queue.filter(({ hold }) => hold).map(({ title, hold }) => `on hold: ${title} (${hold})`);
    console.log([...planned, ...held].join('\n') || 'Nothing is planned.');
    console.log(`\n${waiting(queue, log).length} posts are waiting, ${planned.length} have a day.`);
    break;
  }
  case 'first-wait':
  case 'wait': {
    const { wait } = decide(queue, readComments(args[0]), date, minute);
    console.log(manual ? 0 : command === 'wait' ? secondWait(wait) : firstWait(wait));
    break;
  }
  case 'decide': {
    const log = readComments(args[0]);
    // Started by hand: the next post now, whatever the day and the time.
    const chosen = manual ? next(queue, log, date) : undefined;
    const decision = manual
      ? { due: Boolean(chosen), id: chosen?.id, reason: chosen ? 'Started by hand.' : 'No post can go out now.' }
      : decide(queue, log, date, minute);
    write('GITHUB_OUTPUT', `due=${decision.due}\nid=${decision.id ?? ''}\ndate=${date}`);
    const text = decision.id ? `\n\nNext: **${find(decision.id).title}**\n\n\`\`\`text\n${find(decision.id).text}\n\`\`\`` : '';
    const plan = forecast(log).map((line) => `- ${line}`).join('\n');
    write('GITHUB_STEP_SUMMARY', `### LinkedIn\n\n${decision.reason}${text}\n\n**Coming up**\n\n${plan || 'Nothing is planned.'}`);
    console.log(decision.reason, decision.id ?? '', isPostingDay(date) ? '(posting day)' : '');
    break;
  }
  case 'check': {
    const post = find(args[0]);
    if (!waiting(queue, readComments(args[1])).includes(post)) throw new Error(`"${post.id}" is on hold or was sent already`);
    // This job can start later than the decision, or be run again on another day.
    if (!manual && (args[2] !== date || !inWindow(minute))) throw new Error(`It is ${date} ${clock(minute)}: outside the posting time`);
    if (post.article) {
      const page = `https://dalust.me/insights/${post.article}/`;
      const { status } = await fetch(page, { signal: AbortSignal.timeout(20_000) });
      if (status !== 200) throw new Error(`${page} is not live: ${status}`);
    }
    break;
  }
  case 'send': {
    const post = find(args[0]);
    const expires = env('LINKEDIN_TOKEN_EXPIRES');
    const result = await send(
      post.text,
      { token: env('LINKEDIN_ACCESS_TOKEN'), author: env('LINKEDIN_AUTHOR_URN'), expires, version: env('LINKEDIN_API_VERSION') },
      new Date(),
    );
    const on = args[1] ?? date;
    const left = expires ? daysLeft(expires, date) : Infinity;
    const renew = left <= 14 ? `\n\nThe LinkedIn key runs out in ${left} days (${expires}). See docs/linkedin.md.` : '';
    const line =
      result.step === 'posted'
        ? logLine('posted', post.id, on, result.link)
        : result.step === 'failed'
          ? logLine('failed', post.id, on, result.reason)
          : `Unclear: ${result.reason}. Look on LinkedIn whether "${post.title}" is there. It is not sent again until you comment ` +
            `\`${logLine('posted', post.id, on, 'by hand')}\` or \`${logLine('failed', post.id, on, 'not there')}\`.`;
    writeFileSync('result.md', line + renew);
    console.log(line);
    if (result.step !== 'posted') process.exitCode = 1;
    break;
  }
  default:
    throw new Error('Use queue, first-wait, wait, decide, check or send');
}
