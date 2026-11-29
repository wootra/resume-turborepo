import { endpoint } from '@/server-utils/blog/api';
import { saveImage } from '@/server-utils/blog/images';

export const prerender = false;

export const POST = endpoint(async (_, body) => saveImage(body));
