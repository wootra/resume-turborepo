import { endpoint } from '@/server-utils/blog/api';
import { renderMarkdown } from '@/server-utils/blog/markdown';

export const prerender = false;

export const POST = endpoint(async (_, body) => ({ html: renderMarkdown(String(body.body ?? '').slice(0, 200_000)) }));
