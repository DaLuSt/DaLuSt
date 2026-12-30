import { z } from 'astro/zod';
import { publicationFields } from './publication';

const httpsUrl = z.url({ protocol: /^https$/ });

/** `image` is Astro's image helper, passed in so that the schema can be tested without Astro. */
export const projectSchema = <Image extends z.ZodType>(image: Image) =>
  z
    .strictObject({
      title: z.string().min(1),
      question: z.string().min(1).describe('The question behind the project, shown before the description'),
      description: z.string().min(1).max(240),
      categories: z.array(z.string().min(1)).min(1),
      technologies: z.array(z.string().min(1)).min(1),
      role: z.string().min(1),
      ...publicationFields,
      featured: z.boolean().default(false).describe('Shown on the homepage, with a line in the opening drawing'),
      order: z.number().int().positive().describe('Position in lists, lowest first'),
      publishedAt: z.coerce.date().optional(),
      cover: image.optional(),
      coverAlt: z.string().min(1).optional(),
      flow: z
        .strictObject({
          title: z.string().min(1),
          steps: z.array(z.strictObject({ title: z.string().min(1), text: z.string().min(1) })).min(2).max(5),
          fallback: z.string().min(1).optional().describe('What happens when a step cannot be completed'),
        })
        .optional(),
      tryDecision: z.boolean().default(false).describe('Shows the interactive decision of the Architecture Knowledge Graph'),
      followOneLaw: z.boolean().default(false).describe('Links to the page "Follow one law"'),
      demo: httpsUrl.optional(),
      repository: httpsUrl.optional(),
    })
    .refine((project) => !project.cover || project.coverAlt, {
      message: 'A cover needs a coverAlt',
      path: ['coverAlt'],
    })
    .refine((project) => project.demo || project.repository, {
      message: 'A project needs a demo or a repository to link to',
      path: ['demo'],
    });
