import { endpoint } from '@/server-utils/blog/api';
import { logout } from '@/server-utils/blog/auth';

export const prerender = false;

export const POST = endpoint(async ({ cookies }) => logout(cookies), { writerOnly: false });
