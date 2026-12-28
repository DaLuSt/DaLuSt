import { describe, expect, it } from 'vitest';
import { postFile, preparedPost, publishedPosts, slug, toMarkdown } from '../../scripts/posts';
import { postSchema } from '../../src/schemas/post';

const link = 'https://www.linkedin.com/feed/update/urn:li:share:123/';
const comment = (body: string, login = 'github-actions[bot]') => ({ body, created_at: '2026-12-27T18:39:49Z', user: { login } });

describe('publishedPosts', () => {
  it('reads what was logged as posted', () => {
    expect(publishedPosts([comment(`Posted idea post 8 on 2026-12-27: ${link}`)])).toEqual([
      { number: 8, date: '2026-12-27', link, loggedAt: '2026-12-27T18:39:49Z' },
    ]);
  });
  it.each([
    ['a failure', comment('Failed idea post 9 on 2027-01-02: see the run')],
    ['a post skipped by hand', comment('Posted idea post 9 on 2027-01-02: by hand')],
    ['a comment by someone else', comment(`Posted idea post 9 on 2027-01-02: ${link}`, 'someone')],
    ['a link to another site', comment('Posted idea post 9 on 2027-01-02: https://example.com/')],
    ['text around the line', comment(`Posted idea post 9 on 2027-01-02: ${link}\nmore`)],
  ])('ignores %s', (_, entry) => {
    expect(publishedPosts([entry])).toEqual([]);
  });
});

const bank = `## 3. Idea posts

### Post 1. First

*Kind: Fact. Atlas entities: AA-ONE, AA-, site statistics (edges).*

\`\`\`text
Is this "first"?

Text.

#data
\`\`\`

### Post 10. Tenth

\`\`\`text
UPCOMING
\`\`\`
`;

describe('preparedPost', () => {
  it('takes only the post that was asked for', () => {
    const post = preparedPost(bank, 1);
    expect(post).toEqual({ title: 'First', entities: ['AA-ONE', 'AA-', 'site statistics (edges)'], text: 'Is this "first"?\n\nText.\n\n#data' });
  });
  it('stops at a post that is missing', () => {
    expect(() => preparedPost(bank, 2)).toThrow('Post 2');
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

it('makes addresses from titles', () => {
  expect(slug('Africa’s café: 98 percent, really?')).toBe('africas-cafe-98-percent-really');
});

it('writes known Atlas entries only', () => {
  const file = postFile({ date: '2026-12-27', link }, preparedPost(bank, 1), new Map([['AA-ONE', 'The "One" Act']]), 'visible');
  expect(file).toContain(`linkedin: ${link}\nproject: visible\n`);
  expect(file).toContain('atlas:\n  - { id: AA-ONE, name: "The \\"One\\" Act" }\nstatus: published');
});

it('the build refuses a post without a link to LinkedIn', () => {
  const post = { title: 'A', description: 'B', publishedAt: '2026-12-27', linkedin: link, status: 'published', visibility: 'public' };
  expect(postSchema.safeParse(post).success).toBe(true);
  expect(postSchema.safeParse({ ...post, linkedin: undefined }).success).toBe(false);
  expect(postSchema.safeParse({ ...post, linkedin: 'https://example.com/' }).success).toBe(false);
});
