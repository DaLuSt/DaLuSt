import { z } from 'astro/zod';
import { publicationFields } from './publication';

/** `shows` is one sentence about where the skill can be seen, `links` lead there. Daan confirms them. */
const provenItem = z.strictObject({
  name: z.string().min(1),
  shows: z.string().min(1),
  links: z
    .array(z.string().regex(/^(projects|insights|posts|experience|skills)\/[a-z0-9-]+$/))
    .min(1)
    .describe('Folder and file name in src/content/, without .md'),
});

/** A group of skills, tools, certificates or languages. There is no level: the site does not rate skills or tools. */
export const skillSchema = z.strictObject({
  title: z.string().min(1),
  kind: z.enum(['skill', 'tool', 'certificate', 'language']),
  items: z.array(z.union([z.string().min(1), provenItem])).min(1),
  ...publicationFields,
  order: z.number().int().positive(),
});
