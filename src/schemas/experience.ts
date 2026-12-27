import { z } from 'astro/zod';
import { publicationFields } from './publication';

/** Dates and employers are left out on purpose: those are on LinkedIn. */
export const experienceSchema = z.strictObject({
  title: z.string().min(1),
  kind: z.enum(['work', 'education']),
  context: z.string().min(1).optional(),
  ...publicationFields,
  order: z.number().int().positive(),
});
