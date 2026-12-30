import type { APIRoute } from 'astro';
import { getSearchWords } from '../services/content';

/** The words of every public article and short post, by address. The search bar loads it when somebody starts to use it. */
export const GET: APIRoute = async () => Response.json(await getSearchWords());
