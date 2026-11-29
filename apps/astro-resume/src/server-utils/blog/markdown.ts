import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';

/** Markdown to safe HTML: scripts, event handlers and unknown tags are removed. */
export function renderMarkdown(markdown: string) {
	return sanitizeHtml(marked.parse(markdown, { async: false, gfm: true, breaks: true }), {
		allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img', 'del'],
		allowedAttributes: {
			a: ['href', 'title', 'target', 'rel'],
			img: ['src', 'alt', 'title', 'width', 'height', 'loading'],
			code: ['class'],
			th: ['align'],
			td: ['align'],
		},
		allowedSchemes: ['http', 'https', 'mailto'],
		transformTags: {
			img: sanitizeHtml.simpleTransform('img', { loading: 'lazy' }),
		},
	});
}

/** The address of the first image of a post, used on its card. */
export function firstImage(markdown: string) {
	const source = renderMarkdown(markdown).match(/<img\s[^>]*?src="([^"]+)"/)?.[1];
	return source?.replaceAll('&amp;', '&');
}
