import type { APIContext } from 'astro';
import { currentWriter } from './auth';

export const json = (body: unknown, status = 200) =>
	new Response(JSON.stringify(body), {
		status,
		headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
	});

/** An error whose message may be shown to the visitor. */
export class RequestError extends Error {
	constructor(
		message: string,
		readonly status = 400
	) {
		super(message);
	}
}

type Options = { writerOnly?: boolean };

/** Wraps a JSON endpoint that changes something: same origin only, and by default only for the writer. */
export const endpoint =
	(handler: (context: APIContext, body: Record<string, unknown>) => Promise<unknown>, options: Options = {}) =>
	async (context: APIContext) => {
		const { request } = context;
		try {
			const origin = request.headers.get('origin');
			const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
			if (!origin || new URL(origin).host !== host) throw new RequestError('Cross-site request refused.', 403);
			if (!request.headers.get('content-type')?.startsWith('application/json'))
				throw new RequestError('JSON expected.', 415);
			if (options.writerOnly !== false && !(await currentWriter(context.cookies)))
				throw new RequestError('Please log in again.', 401);
			const body = await request.json().catch(() => undefined);
			if (!body || typeof body !== 'object') throw new RequestError('Invalid request.');
			return json((await handler(context, body)) ?? {});
		} catch (error) {
			if (error instanceof RequestError) return json({ error: error.message }, error.status);
			console.error(error);
			return json({ error: 'Something went wrong on the server.' }, 500);
		}
	};
