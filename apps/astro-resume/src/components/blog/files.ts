import { getCollection, type CollectionEntry } from 'astro:content';
import type { PostSummary } from './types';

/** The posts written as files in src/content/blog, in the same shape as the database posts. */
export async function filePosts(): Promise<PostSummary[]> {
	// images imported by relative path, so that they can be shown on a card
	const assets = import.meta.glob<{ default: ImageMetadata }>('/src/content/blog/**/*.{png,jpg,jpeg,webp,gif}', {
		eager: true,
	});
	const entries: CollectionEntry<'blog'>[] = await getCollection('blog');
	return entries.filter(entry => !entry.data.isDraft).map(({ slug, data, body }) => {
		const first = body.match(/!\[[^\]]*\]\(\s*<?([^)\s>]+)|<img\s[^>]*?src=["']([^"']+)["']/);
		let cover = first?.[1] ?? first?.[2];
		if (cover && !/^(https?:)?\/\/|^\//.test(cover))
			cover = assets[`/src/content/blog/${cover.replace(/^\.\//, '')}`]?.default.src;
		return {
			href: `/blog/${slug}`,
			title: data.title,
			date: data.pubDate,
			type: 'web' as const,
			moves: data.tags.map((name: string) => ({ name })),
			cover,
		};
	});
}
