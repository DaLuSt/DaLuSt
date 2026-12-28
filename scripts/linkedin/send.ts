/** Sends one text to LinkedIn's Posts API. The key comes from the environment and is never printed. */
import { LIMIT } from './queue.ts';

/** `unknown`: LinkedIn may have taken the post. It must not be sent again before someone has looked. */
export type Result = { step: 'posted'; link: string } | { step: 'failed' | 'unknown'; reason: string };

/** LinkedIn reserves these characters. A # that starts a hashtag keeps its meaning. */
export const escapeText = (text: string) =>
  text.replace(/[\\|{}@[\]()<>#*_~]/g, '\\$&').replace(/(?<!\S)\\#(?=[A-Za-z])/g, '#');

/** LinkedIn publishes a version every month and supports it for a year. Last month's always exists. */
export const apiVersion = (now: Date) =>
  new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1)).toISOString().slice(0, 7).replace('-', '');

export const daysLeft = (expires: string, today: string) => Math.round((Date.parse(expires) - Date.parse(today)) / 86_400_000);

const reasons: Record<number, string> = {
  401: 'the key has expired or was withdrawn. Make a new one',
  403: 'LinkedIn refused permission. Check the products of the app and LINKEDIN_AUTHOR_URN',
  422: 'LinkedIn rejected the text',
  426: 'this API version is no longer supported. Set LINKEDIN_API_VERSION to a current one, such as 202701',
  429: 'the limit of LinkedIn was reached',
};

export interface Key {
  token: string;
  author: string;
  expires: string;
  version?: string;
}

export async function send(text: string, key: Key, now: Date, request: typeof fetch = fetch): Promise<Result> {
  const failed = (reason: string): Result => ({ step: 'failed', reason });
  if (!text.trim() || text.length > LIMIT) return failed('the text is empty or too long');
  if (!key.token) return failed('LINKEDIN_ACCESS_TOKEN is not set');
  if (!/^urn:li:person:[A-Za-z0-9_-]+$/.test(key.author)) return failed('LINKEDIN_AUTHOR_URN is not set, or does not look like urn:li:person:...');
  if (key.expires && !(daysLeft(key.expires, now.toISOString().slice(0, 10)) >= 0)) return failed('the key has expired. Make a new one');
  let response: Response;
  try {
    response = await request('https://api.linkedin.com/rest/posts', {
      method: 'POST',
      signal: AbortSignal.timeout(30_000),
      headers: {
        Authorization: `Bearer ${key.token}`,
        'Content-Type': 'application/json',
        'X-Restli-Protocol-Version': '2.0.0',
        'Linkedin-Version': key.version || apiVersion(now),
      },
      body: JSON.stringify({
        author: key.author,
        commentary: escapeText(text),
        visibility: 'PUBLIC',
        distribution: { feedDistribution: 'MAIN_FEED', targetEntities: [], thirdPartyDistributionChannels: [] },
        lifecycleState: 'PUBLISHED',
        isReshareDisabledByAuthor: false,
      }),
    });
  } catch {
    return { step: 'unknown', reason: 'the connection was lost before LinkedIn answered' };
  }
  const id = response.headers.get('x-restli-id') ?? '';
  if (response.status === 201 && /^urn:li:(share|ugcPost|activity):\d+$/.test(id)) {
    return { step: 'posted', link: `https://www.linkedin.com/feed/update/${id}/` };
  }
  // The answer itself is left out: this ends up in a public log.
  if (response.ok || response.status >= 500) return { step: 'unknown', reason: `LinkedIn answered ${response.status} without a link` };
  return failed(`LinkedIn answered ${response.status}: ${reasons[response.status] ?? 'unexpected answer'}`);
}
