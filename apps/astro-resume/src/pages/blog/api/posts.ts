import { endpoint } from '@/server-utils/blog/api';
import { deletePost, savePost } from '@/server-utils/blog/posts';

export const prerender = false;

export const POST = endpoint(async (_, body) => savePost(body));
export const DELETE = endpoint(async (_, body) => deletePost(Number(body.id)));
