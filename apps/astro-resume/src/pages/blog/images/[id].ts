import type { APIRoute } from 'astro';
import { readImage } from '@/server-utils/blog/images';

export const prerender = false;

export const GET: APIRoute = async ({ params, url }) => {
	const image = await readImage(params.id ?? '', url.searchParams.get('size') === 'thumb');
	if (!image) return new Response('Not found', { status: 404 });
	return new Response(new Uint8Array(image.bytes), {
		headers: {
			'content-type': image.mime,
			'x-content-type-options': 'nosniff',
			// an uploaded image never changes
			'cache-control': 'public, max-age=31536000, immutable',
		},
	});
};
