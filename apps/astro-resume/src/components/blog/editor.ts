import { send } from './client';

/** longest side of the stored image and of its card thumbnail */
const SIZE = { data: 1600, thumb: 640 };
const MAX_BYTES = 2_500_000;

const encode = (canvas: HTMLCanvasElement, type: string) =>
	new Promise<Blob | null>(resolve => canvas.toBlob(resolve, type, 0.82));

async function resize(bitmap: ImageBitmap, longest: number) {
	const scale = Math.min(1, longest / Math.max(bitmap.width, bitmap.height));
	const canvas = document.createElement('canvas');
	canvas.width = Math.max(1, Math.round(bitmap.width * scale));
	canvas.height = Math.max(1, Math.round(bitmap.height * scale));
	const context = canvas.getContext('2d')!;
	context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
	let blob = await encode(canvas, 'image/webp');
	if (blob?.type !== 'image/webp') {
		// some browsers cannot write WebP; JPEG has no transparency, so paint a white background
		context.globalCompositeOperation = 'destination-over';
		context.fillStyle = '#fff';
		context.fillRect(0, 0, canvas.width, canvas.height);
		blob = await encode(canvas, 'image/jpeg');
	}
	if (!blob) throw new Error('The image cannot be converted.');
	return blob;
}

const base64 = (blob: Blob) =>
	new Promise<string>((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(String(reader.result).split(',')[1]);
		reader.onerror = () => reject(reader.error);
		reader.readAsDataURL(blob);
	});

/** shrinks the picture in the browser, then uploads it with its thumbnail */
async function upload(file: File) {
	const bitmap = await createImageBitmap(file).catch(() => {
		throw new Error(`${file.name} is not an image this browser can read.`);
	});
	// GIFs are kept as they are, so that they still move
	const data = file.type === 'image/gif' ? file : await resize(bitmap, SIZE.data);
	if (data.size > MAX_BYTES) throw new Error(`${file.name} is too large (limit 2.5 MB).`);
	const thumb = await resize(bitmap, SIZE.thumb);
	bitmap.close();
	return send<{ url: string }>('/blog/api/images', { data: await base64(data), thumb: await base64(thumb) });
}

function initEditor(form: HTMLFormElement, signal: AbortSignal) {
	const $ = <T extends Element>(selector: string) => form.querySelector<T>(selector)!;
	const body = $<HTMLTextAreaElement>('textarea');
	const picker = $<HTMLInputElement>('input[type=file]');
	const message = $<HTMLElement>('.form-message');
	const moves = $<HTMLElement>('[data-moves]');
	const previewButton = $<HTMLButtonElement>('[data-preview]');
	const previewArea = $<HTMLElement>('[data-preview-area]');
	const template = moves.querySelector('.move-row')!.cloneNode(true) as HTMLElement;
	let dirty = false;
	let uploads = 0;

	const say = (text: string) => (message.textContent = text);
	const busy = (value: boolean) =>
		form.querySelectorAll<HTMLButtonElement>('button[type=submit], [data-delete]').forEach(b => (b.disabled = value));

	form.addEventListener(
		'input',
		event => {
			dirty = true;
			const target = event.target as HTMLInputElement;
			if (target.matches('[data-power]')) target.parentElement!.querySelector('output')!.textContent = target.value;
		},
		{ signal }
	);

	const addImages = async (files: Iterable<File>) => {
		for (const file of files) {
			if (!file.type.startsWith('image/')) continue;
			const placeholder = `![uploading ${crypto.randomUUID().slice(0, 8)}]()`;
			body.setRangeText(`\n${placeholder}\n`, body.selectionStart, body.selectionEnd, 'end');
			dirty = true;
			uploads++;
			busy(true);
			say('Uploading…');
			try {
				const { url } = await upload(file);
				const alt = file.name.replace(/\.\w+$/, '').replace(/[[\]()]/g, '');
				body.value = body.value.replace(placeholder, () => `![${alt}](${url})`);
				say('');
			} catch (error) {
				body.value = body.value.replace(`\n${placeholder}\n`, '');
				say((error as Error).message);
			} finally {
				if (--uploads === 0) busy(false);
			}
		}
	};

	body.addEventListener(
		'paste',
		event => {
			const files = Array.from(event.clipboardData?.files ?? []);
			if (!files.length) return;
			event.preventDefault();
			void addImages(files);
		},
		{ signal }
	);
	body.addEventListener(
		'dragover',
		event => {
			if (event.dataTransfer?.types.includes('Files')) event.preventDefault();
		},
		{ signal }
	);
	body.addEventListener(
		'drop',
		event => {
			const files = Array.from(event.dataTransfer?.files ?? []);
			if (!files.length) return;
			event.preventDefault();
			void addImages(files);
		},
		{ signal }
	);
	picker.addEventListener(
		'change',
		async () => {
			const files = Array.from(picker.files ?? []);
			picker.value = '';
			await addImages(files);
		},
		{ signal }
	);

	const togglePreview = async () => {
		const show = previewArea.hidden;
		if (show) {
			const { html } = await send<{ html: string }>('/blog/api/preview', { body: body.value });
			// sanitized by the server
			previewArea.innerHTML = html;
		}
		previewArea.hidden = !show;
		body.closest('label')!.hidden = show;
		previewButton.setAttribute('aria-pressed', String(show));
		previewButton.textContent = show ? 'Back to writing' : 'Preview';
	};

	const remove = async () => {
		if (!confirm('Delete this post? This cannot be undone.')) return;
		await send('/blog/api/posts', { id: Number(form.dataset.id) }, 'DELETE');
		dirty = false;
		location.assign('/blog');
	};

	form.addEventListener(
		'click',
		async event => {
			const button = (event.target as HTMLElement).closest('button');
			if (!button) return;
			try {
				if (button.matches('[data-image]')) picker.click();
				else if (button.matches('[data-preview]')) await togglePreview();
				else if (button.matches('[data-delete]')) await remove();
				else if (button.matches('[data-add]')) {
					if (moves.children.length >= 8) return say('Up to 8 technologies.');
					const row = template.cloneNode(true) as HTMLElement;
					row.querySelector<HTMLInputElement>('[data-name]')!.value = '';
					moves.append(row);
					row.querySelector<HTMLInputElement>('[data-name]')!.focus();
				} else if (button.matches('[data-remove]')) {
					dirty = true;
					if (moves.children.length > 1) button.closest('.move-row')!.remove();
					else button.parentElement!.querySelector<HTMLInputElement>('[data-name]')!.value = '';
				}
			} catch (error) {
				say((error as Error).message);
			}
		},
		{ signal }
	);

	form.addEventListener(
		'submit',
		async event => {
			event.preventDefault();
			if (uploads) return say('Wait until the images are uploaded.');
			const data = new FormData(form);
			busy(true);
			say('Saving…');
			try {
				const saved = await send<{ id: number; slug: string }>('/blog/api/posts', {
					id: form.dataset.id ? Number(form.dataset.id) : undefined,
					title: data.get('title'),
					type: data.get('type'),
					body: body.value,
					moves: Array.from(moves.children, row => ({
						name: row.querySelector<HTMLInputElement>('[data-name]')!.value,
						power: Number(row.querySelector<HTMLInputElement>('[data-power]')!.value),
					})),
					published: (event.submitter as HTMLButtonElement | null)?.value === 'publish',
				});
				dirty = false;
				location.assign(`/blog/post/${encodeURIComponent(saved.slug)}`);
			} catch (error) {
				say((error as Error).message);
				busy(false);
			}
		},
		{ signal }
	);

	// do not lose unsaved text by leaving the page
	window.addEventListener(
		'beforeunload',
		event => {
			if (dirty) event.preventDefault();
		},
		{ signal }
	);
	document.addEventListener(
		'astro:before-preparation',
		event => {
			if (dirty && !confirm('Leave without saving?')) event.preventDefault();
		},
		{ signal }
	);
}

let controller: AbortController | undefined;
document.addEventListener('astro:before-swap', () => controller?.abort());
document.addEventListener('astro:page-load', () => {
	controller?.abort();
	controller = new AbortController();
	const form = document.querySelector<HTMLFormElement>('#editor');
	if (form) initEditor(form, controller.signal);
});
