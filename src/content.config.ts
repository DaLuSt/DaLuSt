import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { experienceSchema } from './schemas/experience';
import { insightSchema } from './schemas/insight';
import { postSchema } from './schemas/post';
import { projectSchema } from './schemas/project';
import { skillSchema } from './schemas/skill';

// The publication test points this to its own fixtures.
const root = process.env.CONTENT_ROOT || './src/content';

export const collections = {
  projects: defineCollection({
    loader: glob({ pattern: '*.md', base: `${root}/projects` }),
    schema: ({ image }) => projectSchema(image()),
  }),
  insights: defineCollection({
    loader: glob({ pattern: '*.md', base: `${root}/insights` }),
    schema: insightSchema,
  }),
  posts: defineCollection({
    loader: glob({ pattern: '*.md', base: `${root}/posts` }),
    schema: postSchema,
  }),
  experience: defineCollection({
    loader: glob({ pattern: '*.md', base: `${root}/experience` }),
    schema: experienceSchema,
  }),
  skills: defineCollection({
    loader: glob({ pattern: '*.md', base: `${root}/skills` }),
    schema: skillSchema,
  }),
};
