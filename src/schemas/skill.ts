import { z } from 'astro/zod';
import { publicationFields } from './publication';

/** A group of skills, tools, certificates or languages. There is no level: the site does not rate skills or tools. */
export const skillSchema = z.strictObject({
  title: z.string().min(1),
  kind: z.enum(['skill', 'tool', 'certificate', 'language']),
  items: z.array(z.string().min(1)).min(1),
  projects: z.array(z.string().min(1)).default([]).describe('File names of projects to link to, without .md'),
  ...publicationFields,
  order: z.number().int().positive(),
});
