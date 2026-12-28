import type { APIRoute } from 'astro';
import { site as identity } from '../config/site';
import { getInsights } from '../services/content';

const escape = (text: string) => text.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);

/** Titles and summaries, newest first. A build without a public address uses a local one, because a feed needs full links. */
export const GET: APIRoute = async ({ site = new URL('http://localhost:4321') }) => {
  const items = (await getInsights()).map(({ slug, title, description, publishedAt }) => {
    const link = new URL(`/insights/${slug}/`, site).href;
    return `<item><title>${escape(title)}</title><link>${link}</link><guid>${link}</guid><description>${escape(description)}</description><pubDate>${publishedAt.toUTCString()}</pubDate></item>`;
  });
  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>${escape(`${identity.brand}, the work of ${identity.name}`)}</title>
<link>${new URL('/insights/', site).href}</link>
<atom:link href="${new URL('/rss.xml', site).href}" rel="self" type="application/rss+xml"/>
<description>${escape(identity.tagline)}</description>
<language>en</language>
${items.join('\n')}
</channel></rss>
`;
  return new Response(feed, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
