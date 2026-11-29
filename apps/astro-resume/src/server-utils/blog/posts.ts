import { elements, type ElementType } from '@/components/cards/types';
import type { PostMove } from '@/components/blog/types';
import { RequestError } from './api';
import { query } from './db';
import { firstImage } from './markdown';

export type Post = {
	id: number;
	slug: string;
	title: string;
	body: string;
	type: ElementType;
	moves: PostMove[];
	cover: string | null;
	published: boolean;
	published_at: Date | null;
	created_at: Date;
};

const IMAGE_PATH = /\/blog\/images\/([0-9a-f-]{36})/g;

export const listPosts = (withDrafts: boolean) =>
	query<Omit<Post, 'body'>>(
		`SELECT id, slug, title, type, moves, cover, published, published_at, created_at FROM blog_post
		 WHERE published OR $1 ORDER BY coalesce(published_at, created_at) DESC`,
		[withDrafts]
	);

export const findBySlug = async (slug: string) =>
	(await query<Post>('SELECT * FROM blog_post WHERE slug = $1', [slug]))[0];

export const findById = async (id: number) =>
	Number.isSafeInteger(id) && id > 0 ? (await query<Post>('SELECT * FROM blog_post WHERE id = $1', [id]))[0] : undefined;

/** keeps letters of every language, so Korean titles stay readable in the address */
const slugify = (title: string) =>
	title
		.normalize('NFC')
		.toLowerCase()
		.replace(/[^\p{L}\p{N}]+/gu, '-')
		.slice(0, 80)
		.replace(/^-+|-+$/g, '') || 'post';

async function freeSlug(title: string) {
	const base = slugify(title);
	for (let n = 1; ; n++) {
		const slug = n === 1 ? base : `${base}-${n}`;
		if (!(await findBySlug(slug))) return slug;
	}
}

function validate(input: Record<string, unknown>) {
	const title = typeof input.title === 'string' ? input.title.trim() : '';
	const body = typeof input.body === 'string' ? input.body : '';
	if (!title || title.length > 150) throw new RequestError('A title of up to 150 characters is required.');
	if (body.length > 200_000) throw new RequestError('The post is too long.');
	const type = (Object.hasOwn(elements, String(input.type)) ? String(input.type) : 'web') as ElementType;
	const moves = (Array.isArray(input.moves) ? input.moves : [])
		.map(move => ({
			name: String(move?.name ?? '')
				.trim()
				.slice(0, 40),
			power: Math.min(100, Math.max(10, Math.round(Number(move?.power)) || 50)),
		}))
		.filter(move => move.name)
		.slice(0, 8);
	return { title, body, type, moves, published: input.published === true };
}

export async function savePost(input: Record<string, unknown>) {
	const { title, body, type, moves, published } = validate(input);
	const values = [title, body, type, JSON.stringify(moves), firstImage(body) ?? null, published];
	if (input.id) {
		// the address of a post does not change when it is edited
		const [saved] = await query<{ id: number; slug: string }>(
			`UPDATE blog_post SET title = $1, body = $2, type = $3, moves = $4, cover = $5, published = $6,
			   published_at = coalesce(published_at, CASE WHEN $6 THEN now() END), updated_at = now()
			 WHERE id = $7 RETURNING id, slug`,
			[...values, Number(input.id)]
		);
		if (!saved) throw new RequestError('The post does not exist anymore.', 404);
		return saved;
	}
	const [saved] = await query<{ id: number; slug: string }>(
		`INSERT INTO blog_post (title, body, type, moves, cover, published, published_at, slug)
		 VALUES ($1, $2, $3, $4, $5, $6, CASE WHEN $6 THEN now() END, $7) RETURNING id, slug`,
		[...values, await freeSlug(title)]
	);
	return saved;
}

export async function deletePost(id: number) {
	const post = await findById(id);
	if (!post) throw new RequestError('The post does not exist anymore.', 404);
	await query('DELETE FROM blog_post WHERE id = $1', [id]);
	// remove its uploaded images, unless another post shows them too
	for (const [, image] of post.body.matchAll(IMAGE_PATH)) {
		await query(
			`DELETE FROM blog_image WHERE id::text = $1
			 AND NOT EXISTS (SELECT 1 FROM blog_post WHERE position($1 in body) > 0)`,
			[image]
		);
	}
}
