import { z } from 'astro/zod';
import { publicationFields } from './publication';

/** Written by LinkedIn when a post goes out, so a post without this link has not been published. */
export const linkedInPost = /^https:\/\/www\.linkedin\.com\/feed\/update\/urn:li:(share|ugcPost|activity):\d+\/$/;

/** A short post that has appeared on LinkedIn. The files are made by scripts/sync-posts.ts. */
export const postSchema = z.strictObject({
  title: z.string().min(1),
  description: z.string().min(1).max(240),
  publishedAt: z.coerce.date(),
  linkedin: z.string().regex(linkedInPost),
  project: z.string().min(1).optional().describe('File name of the project the post is about, without .md'),
  atlas: z
    .array(z.strictObject({ id: z.string().regex(/^[A-Z0-9-]+$/), name: z.string().min(1) }))
    .default([])
    .describe('Entries of the Data Initiatives Atlas that the facts come from'),
  ...publicationFields,
});
