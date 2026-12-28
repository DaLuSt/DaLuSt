import { z } from 'astro/zod';
import { publicationFields } from './publication';

/** An article. The date is required: the overview and the RSS feed sort by it. */
export const insightSchema = z.strictObject({
  title: z.string().min(1),
  description: z.string().min(1).max(240),
  categories: z.array(z.string().min(1)).min(1),
  publishedAt: z.coerce.date(),
  updatedAt: z.coerce.date().optional(),
  projects: z.array(z.string().min(1)).default([]).describe('File names of projects the article is about, without .md'),
  ...publicationFields,
});
