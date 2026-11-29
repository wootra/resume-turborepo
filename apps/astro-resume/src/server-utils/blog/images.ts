import { randomUUID } from 'node:crypto';
import { RequestError } from './api';
import { query } from './db';

const MAX = { data: 2_500_000, thumb: 500_000 };

/** the type is decided by the content of the file, not by what the browser says */
function mimeOf(bytes: Buffer) {
	if (bytes.subarray(0, 4).toString('hex') === '89504e47') return 'image/png';
	if (bytes.subarray(0, 3).toString('hex') === 'ffd8ff') return 'image/jpeg';
	if (bytes.subarray(0, 4).toString() === 'GIF8') return 'image/gif';
	if (bytes.subarray(0, 4).toString() === 'RIFF' && bytes.subarray(8, 12).toString() === 'WEBP') return 'image/webp';
	return undefined;
}

function decode(value: unknown, max: number) {
	const bytes = Buffer.from(typeof value === 'string' ? value : '', 'base64');
	if (!mimeOf(bytes)) throw new RequestError('Only PNG, JPEG, WebP and GIF images can be uploaded.');
	if (bytes.length > max) throw new RequestError('The image is too large.', 413);
	return bytes;
}

export async function saveImage(input: Record<string, unknown>) {
	const data = decode(input.data, MAX.data);
	const thumb = decode(input.thumb, MAX.thumb);
	const id = randomUUID();
	await query('INSERT INTO blog_image (id, mime, data, thumb) VALUES ($1, $2, $3, $4)', [id, mimeOf(data), data, thumb]);
	return { url: `/blog/images/${id}` };
}

export async function readImage(id: string, thumb: boolean) {
	if (!/^[0-9a-f-]{36}$/.test(id)) return undefined;
	const [image] = await query<{ bytes: Buffer }>(
		`SELECT ${thumb ? 'coalesce(thumb, data)' : 'data'} AS bytes FROM blog_image WHERE id::text = $1`,
		[id]
	);
	return image && { bytes: image.bytes, mime: mimeOf(image.bytes)! };
}
