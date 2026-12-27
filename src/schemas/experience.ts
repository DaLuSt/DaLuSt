import { z } from 'astro/zod';
import { publicationFields } from './publication';

/** Dates are left out on purpose: those are on LinkedIn. `order` 1 is the most recent. */
export const experienceSchema = z.strictObject({
  title: z.string().min(1),
  kind: z.enum(['work', 'independent', 'internship', 'education']),
  current: z.boolean().default(false),
  organisation: z.string().min(1).optional(),
  context: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  projects: z.array(z.string().min(1)).default([]).describe('File names of projects to link to, without .md'),
  ...publicationFields,
  order: z.number().int().positive(),
});
