import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { readQueue, type QueuedPost } from '../../scripts/linkedin/queue';
import { field, forSite, pageFor, postFile, toMarkdown, withLink } from '../../scripts/posts';
import { postSchema } from '../../src/schemas/post';

const link = 'https://www.linkedin.com/feed/update/urn:li:share:123/';
const folder = 'src/content/posts/';
const queue = readQueue();
const advice = 'run "npm run sync-posts" and commit the result';

describe('the short posts on the site', () => {
  it.each(queue.filter(forSite))('$id has a page with the approved text', (post) => {
    expect(existsSync(`${folder}${post.id}.md`), advice).toBe(true);
    const page = readFileSync(`${folder}${post.id}.md`, 'utf8');
    // Once it is out on LinkedIn, the page may be corrected.
    if (!field(page, 'linkedin')) expect(page.split('\n---\n\n')[1], advice).toBe(`${toMarkdown(post.text)}\n`);
  });
  it('were all approved: each is in the queue or has been on LinkedIn', () => {
    for (const name of readdirSync(folder)) {
      const queued = queue.some((post) => `${post.id}.md` === name && !post.article);
      expect(queued || field(readFileSync(folder + name, 'utf8'), 'linkedin'), name).toBeTruthy();
    }
  });
});

describe('toMarkdown', () => {
  it('makes lists, keeps line breaks, and leaves out hashtags and the closing link', () => {
    expect(toMarkdown('Two:\n• one\n• two\nAfter\nthat.\n\nExplore: https://example.com/a_b_c\n\n#data #open_data')).toBe('Two:\n\n- one\n- two\n\nAfter\\\nthat.');
  });
  it('does not let plain text turn into Markdown or HTML, and leaves addresses alone', () => {
    expect(toMarkdown('# a *b* <i>c</i> https://example.com/a_b')).toBe('\\# a \\*b\\* \\<i\\>c\\</i\\> https://example.com/a_b');
  });
});

describe('postFile', () => {
  const post: QueuedPost = { id: 'first', title: 'First', order: 1, project: 'visible', entities: ['AA-ONE'], text: 'Is this "first"?\n\nText.\n\n#data' };
  const names = new Map([['AA-ONE', 'The "One" Act']]);
  it('writes the fields and the text, without a link to LinkedIn', () => {
    expect(postFile(post, '2026-12-29', names)).toBe(
      '---\ntitle: "First"\ndescription: "Is this \\"first\\"?"\npublishedAt: 2026-12-29\nproject: visible\natlas:\n  - { id: AA-ONE, name: "The \\"One\\" Act" }\nstatus: published\nvisibility: public\n---\n\nIs this "first"?\n\nText.\n',
    );
  });
  it('stops at an entry that is not in the Atlas', () => {
    expect(() => postFile(post, '2026-12-29', new Map())).toThrow('AA-ONE');
  });
  it('adds the link once and keeps the date', () => {
    const file = withLink(postFile(post, '2026-12-29', names), link);
    expect(file).toContain(`publishedAt: 2026-12-29\nlinkedin: ${link}\n`);
    expect(field(file, 'linkedin')).toBe(link);
  });
  it('leaves out posts on hold and posts about an article', () => {
    expect([post, { ...post, hold: 'later' }, { ...post, article: 'a' }].filter(forSite)).toEqual([post]);
  });
});

describe('pageFor', () => {
  const names = new Map<string, string>();
  const post: QueuedPost = { id: 'a', title: 'A', order: 1, entities: [], text: 'Text' };
  const late: QueuedPost = { ...post, site: 'after-linkedin' };
  const out = { step: 'posted', id: 'a', date: '2027-01-27', link } as const;
  const show = (page: string) => ['visibility', 'publishedAt', 'linkedin'].map((name) => field(page, name));
  const hidden = pageFor(late, undefined, undefined, '2026-12-30', names);
  it('hides a post that waits for LinkedIn, and shows it with that day once it is out', () => {
    expect(show(hidden)).toEqual(['private', '2026-12-30', undefined]);
    expect(pageFor(late, hidden, undefined, '2027-01-26', names)).toBe(hidden);
    expect(show(pageFor(late, hidden, out, '2027-01-28', names))).toEqual(['public', '2027-01-27', link]);
  });
  it('also shows it when Daan posted it by hand, without a link', () => {
    const byHand = { step: 'posted', id: 'a', date: '2027-01-27' } as const;
    const page = pageFor(late, hidden, byHand, '2027-01-28', names);
    expect(show(page)).toEqual(['public', '2027-01-27', undefined]);
    expect(pageFor(late, page, byHand, '2027-01-29', names)).toBe(page);
  });
  it('leaves the date and the visibility of other posts alone', () => {
    const old = pageFor(post, undefined, undefined, '2026-12-30', names);
    expect(show(pageFor(post, old, out, '2027-01-28', names))).toEqual(['public', '2026-12-30', link]);
    const off = old.replace('visibility: public', 'visibility: private');
    expect(show(pageFor(post, off, out, '2027-01-28', names))).toEqual(['private', '2026-12-30', link]);
  });
});

it('the build accepts only real LinkedIn links', () => {
  const post = { title: 'A', description: 'B', publishedAt: '2026-12-27', status: 'published', visibility: 'public' };
  expect(postSchema.safeParse(post).success).toBe(true);
  expect(postSchema.safeParse({ ...post, linkedin: link }).success).toBe(true);
  expect(postSchema.safeParse({ ...post, linkedin: 'https://example.com/' }).success).toBe(false);
});
