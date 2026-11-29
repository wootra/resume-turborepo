import { endpoint, RequestError } from '@/server-utils/blog/api';
import { login } from '@/server-utils/blog/auth';

export const prerender = false;

export const POST = endpoint(
	async ({ cookies, request, clientAddress }, body) => {
		const { email, password } = body;
		if (typeof email !== 'string' || typeof password !== 'string' || password.length > 200)
			throw new RequestError('Email and password are required.');
		// set by Vercel in front of the function
		const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || clientAddress;
		const result = await login(cookies, ip, email, password);
		if (result === 'locked') throw new RequestError('Too many attempts. Try again in 15 minutes.', 429);
		if (result === 'wrong') throw new RequestError('The email or password is wrong.', 401);
	},
	{ writerOnly: false }
);
