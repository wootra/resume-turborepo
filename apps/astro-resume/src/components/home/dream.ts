/**
 * Dreamy home background: the project screenshots are pasted into one collage,
 * which a WebGL shader keeps warping, blurring and drifting.
 * The mouse (or finger) bends it further, and it keeps changing when nothing moves.
 */

/** collage texture size; a power of two so that it can repeat and have mipmaps */
const SIZE = 1024;
const COLUMNS = 4;
const ROWS = 5;
/** canvas pixels per CSS pixel: the picture is soft anyway, so render small */
const RESOLUTION = 0.6;
const FRAME_MS = 1000 / 40;

const vertexShader = `
attribute vec2 position;
void main() {
	gl_Position = vec4(position, 0.0, 1.0);
}`;

const fragmentShader = `
precision mediump float;
uniform sampler2D collage;
uniform vec2 size;
uniform vec2 mouse;    // 0..1, smoothed
uniform float energy;  // 0..1, how fast the mouse has been moving
uniform float time;

float hash(vec2 p) {
	return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float noise(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(
		mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
		mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
		f.y
	);
}

void main() {
	vec2 screen = gl_FragCoord.xy / size;
	screen.y = 1.0 - screen.y;
	float longSide = max(size.x, size.y);
	vec2 p = (screen - 0.5) * size / longSide;
	vec2 m = (mouse - 0.5) * size / longSide;

	// irregular flow: changes with time and with the mouse position
	vec2 flow = vec2(
		noise(p * 2.6 + m * 2.2 + vec2(time * 0.09, -time * 0.05)),
		noise(p * 2.6 - m * 1.8 + vec2(5.2 - time * 0.06, 1.3 + time * 0.08))
	) - 0.5;
	vec2 fine = vec2(
		noise(p * 7.0 + flow * 3.0 + time * 0.12),
		noise(p * 7.0 - flow * 3.0 - time * 0.10 + 9.1)
	) - 0.5;

	// swirl and ripple around the pointer
	vec2 away = p - m;
	float distance_ = length(away);
	float near = exp(-distance_ * distance_ * 14.0);
	float angle = near * (0.7 + energy * 1.6) * sin(time * 0.35 + 1.0);
	vec2 swirled = m + mat2(cos(angle), sin(angle), -sin(angle), cos(angle)) * away;
	vec2 ripple = normalize(away + 0.0001) * sin(distance_ * 38.0 - time * 2.2) * near * (0.006 + energy * 0.022);

	vec2 uv = swirled * 0.9
		+ flow * (0.13 + energy * 0.08)
		+ fine * 0.025
		+ ripple
		+ vec2(time * 0.008, time * 0.005)
		- m * 0.12;

	// blur breathes across the screen, and clears a little under the pointer
	float soft = noise(p * 3.0 + vec2(-time * 0.11, time * 0.07) + m);
	float radius = mix(0.001, 0.016, soft) * (1.0 - near * 0.75) + energy * 0.004;
	float bias = radius * 110.0;
	vec2 shift = (flow * 0.012 + normalize(away + 0.0001) * near * 0.006) * (0.5 + energy);

	vec3 color = vec3(0.0);
	for (int i = 0; i < 8; i++) {
		float a = float(i) * 2.39996 + time * 0.2;
		vec2 tap = uv + vec2(cos(a), sin(a)) * radius * sqrt((float(i) + 0.5) / 8.0);
		color.r += texture2D(collage, tap + shift, bias).r;
		color.g += texture2D(collage, tap, bias).g;
		color.b += texture2D(collage, tap - shift, bias).b;
	}
	color /= 8.0;

	// violet and blue mist, darker toward the edges
	vec3 mist = mix(vec3(0.30, 0.22, 0.75), vec3(0.75, 0.25, 0.68), noise(p * 1.8 - time * 0.05 + m));
	color = mix(color, color * mist * 1.7 + mist * 0.12, 0.55);
	float vignette = smoothstep(0.85, 0.15, length(screen - 0.5));
	color *= mix(0.3, 0.68, vignette) + near * 0.22;

	gl_FragColor = vec4(color, 1.0);
}`;

const load = (src: string) =>
	new Promise<HTMLImageElement | undefined>(resolve => {
		const image = new Image();
		image.onload = () => resolve(image);
		image.onerror = () => resolve(undefined);
		image.src = src;
	});

async function createCollage(sources: string[]) {
	const images = (await Promise.all(sources.map(load))).filter(image => image !== undefined);
	if (!images.length) return undefined;
	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = SIZE;
	const context = canvas.getContext('2d')!;
	context.fillStyle = '#0b0c1d';
	context.fillRect(0, 0, SIZE, SIZE);
	const w = SIZE / COLUMNS;
	const h = SIZE / ROWS;
	for (let row = 0; row < ROWS; row++) {
		for (let column = 0; column < COLUMNS; column++) {
			// the step of 7 keeps the same screenshot from sitting next to itself
			const image = images[((row * COLUMNS + column) * 7) % images.length];
			const scale = Math.max(w / image.width, h / image.height);
			const sw = w / scale;
			const sh = h / scale;
			// every other column is shifted half a tile; wrap around to stay seamless
			const y = row * h + (column % 2) * (h / 2);
			for (const top of [y, y - SIZE]) {
				context.drawImage(image, (image.width - sw) / 2, 0, sw, sh, column * w + 5, top + 5, w - 10, h - 10);
			}
		}
	}
	return canvas;
}

function createProgram(gl: WebGLRenderingContext) {
	const program = gl.createProgram()!;
	for (const [type, source] of [
		[gl.VERTEX_SHADER, vertexShader],
		[gl.FRAGMENT_SHADER, fragmentShader],
	] as const) {
		const shader = gl.createShader(type)!;
		gl.shaderSource(shader, source);
		gl.compileShader(shader);
		gl.attachShader(program, shader);
	}
	gl.linkProgram(program);
	return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : undefined;
}

async function initDream(canvas: HTMLCanvasElement, signal: AbortSignal) {
	const collage = await createCollage(JSON.parse(canvas.dataset.images ?? '[]'));
	if (!collage || signal.aborted) return;
	// without WebGL the plain page background stays
	const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
	if (!gl) return;
	const program = createProgram(gl);
	if (!program) return;
	gl.useProgram(program);

	gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
	// one triangle that covers the screen
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
	const position = gl.getAttribLocation(program, 'position');
	gl.enableVertexAttribArray(position);
	gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

	gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
	gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, collage);
	gl.generateMipmap(gl.TEXTURE_2D);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);

	const uniform = (name: string) => gl.getUniformLocation(program, name);
	const uSize = uniform('size');
	const uMouse = uniform('mouse');
	const uEnergy = uniform('energy');
	const uTime = uniform('time');

	const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	const target = { x: 0.5, y: 0.5 };
	const mouse = { x: 0.5, y: 0.5 };
	let energy = 0;
	let frame = 0;
	let previous = 0;
	// start from a different moment on every visit
	let time = Math.random() * 100;

	const draw = () => {
		gl.uniform2f(uMouse, mouse.x, mouse.y);
		gl.uniform1f(uEnergy, energy);
		gl.uniform1f(uTime, time);
		gl.drawArrays(gl.TRIANGLES, 0, 3);
	};

	const resize = () => {
		canvas.width = Math.round(canvas.clientWidth * RESOLUTION);
		canvas.height = Math.round(canvas.clientHeight * RESOLUTION);
		gl.viewport(0, 0, canvas.width, canvas.height);
		gl.uniform2f(uSize, canvas.width, canvas.height);
		draw();
	};

	const tick = (now: number) => {
		frame = requestAnimationFrame(tick);
		if (now - previous < FRAME_MS - 2) return;
		const seconds = Math.min((now - previous) / 1000, 0.1);
		previous = now;
		const ease = 1 - Math.exp(-seconds * 3);
		const dx = (target.x - mouse.x) * ease;
		const dy = (target.y - mouse.y) * ease;
		mouse.x += dx;
		mouse.y += dy;
		energy = Math.min(1, energy * Math.exp(-seconds * 1.6) + Math.hypot(dx, dy) * 2.5);
		time += seconds * (1 + energy * 1.5);
		draw();
	};

	window.addEventListener('resize', resize, { signal });
	if (!still) {
		const point = (event: PointerEvent) => {
			target.x = event.clientX / window.innerWidth;
			target.y = event.clientY / window.innerHeight;
		};
		window.addEventListener('pointermove', point, { signal, passive: true });
		window.addEventListener('pointerdown', point, { signal, passive: true });
		// pointer events stop once a touch starts scrolling; touch events keep coming
		window.addEventListener(
			'touchmove',
			event => {
				target.x = event.touches[0].clientX / window.innerWidth;
				target.y = event.touches[0].clientY / window.innerHeight;
			},
			{ signal, passive: true }
		);
		frame = requestAnimationFrame(tick);
	}
	signal.addEventListener('abort', () => {
		cancelAnimationFrame(frame);
		gl.getExtension('WEBGL_lose_context')?.loseContext();
	});

	resize();
	canvas.classList.add('is-ready');
}

let controller: AbortController | undefined;

// stop before the page is swapped out, start again on every page that has the canvas
document.addEventListener('astro:before-swap', () => controller?.abort());
document.addEventListener('astro:page-load', () => {
	controller?.abort();
	controller = new AbortController();
	const canvas = document.querySelector<HTMLCanvasElement>('canvas[data-dream]');
	if (canvas) void initDream(canvas, controller.signal);
});

// a module, so that top level names stay local to this file
export {};
