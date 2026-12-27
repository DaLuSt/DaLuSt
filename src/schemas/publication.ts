import { z } from 'astro/zod';

/** Fields that decide whether an entry may appear on the site. Neither has a default: publishing is a choice. */
export const publicationFields = {
  status: z.enum(['draft', 'published', 'archived']),
  visibility: z.enum(['public', 'private']),
};

export interface Publication {
  status: 'draft' | 'published' | 'archived';
  visibility: 'public' | 'private';
}

export const isPublic = (entry: Publication): boolean =>
  entry.status === 'published' && entry.visibility === 'public';
