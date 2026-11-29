/**
 * Career timeline: a small card grows into a large one in the middle of the screen,
 * and the cards lean toward the mouse.
 */

const DURATION = 480;
/** degrees the large card turns from one edge of the screen to the other */
const TILT = { x: 9, y: 12 };

function lean(element: HTMLElement, x: number, y: number, strength: number) {
	element.style.setProperty('--rx', `${(0.5 - y) * TILT.x * strength}deg`);
	element.style.setProperty('--ry', `${(x - 0.5) * TILT.y * strength}deg`);
	element.style.setProperty('--mx', `${x * 100}%`);
	element.style.setProperty('--my', `${y * 100}%`);
}

function level(element: HTMLElement) {
	for (const name of ['--rx', '--ry', '--mx', '--my']) element.style.removeProperty(name);
}

function initTimeline(root: HTMLElement, signal: AbortSignal) {
	const still = window.matchMedia('(prefers-reduced-motion: reduce)');

	root.querySelectorAll<HTMLButtonElement>('[data-open]').forEach(button => {
		const dialog = root.querySelector<HTMLDialogElement>(`dialog[id="${button.dataset.open}"]`)!;
		const zoom = dialog.querySelector<HTMLElement>('.zoom')!;
		const sheet = dialog.querySelector<HTMLElement>('.sheet')!;
		let closing = false;

		/** the transform that puts the large card on top of the small one */
		const atButton = () => {
			const from = button.getBoundingClientRect();
			const to = zoom.getBoundingClientRect();
			const x = from.left + from.width / 2 - (to.left + to.width / 2);
			const y = from.top + from.height / 2 - (to.top + to.height / 2);
			return `translate(${x}px, ${y}px) scale(${from.width / to.width}, ${from.height / to.height}) rotateY(-35deg)`;
		};
		const animate = (opening: boolean) => {
			const frames = [
				{ transform: atButton(), opacity: 0.3 },
				{ transform: 'none', opacity: 1 },
			];
			return zoom.animate(opening ? frames : frames.reverse(), {
				duration: still.matches ? 0 : DURATION,
				easing: opening ? 'cubic-bezier(0.2, 1.1, 0.3, 1)' : 'cubic-bezier(0.5, 0, 0.7, 0.4)',
				fill: opening ? 'none' : 'forwards',
			});
		};

		const open = () => {
			if (dialog.open) return;
			level(button);
			dialog.showModal();
			dialog.querySelectorAll('.sheet, .body, header').forEach(element => (element.scrollTop = 0));
			animate(true);
			dialog.classList.add('is-shown');
			button.classList.add('is-open');
			history.replaceState(history.state, '', `#${dialog.id}`);
		};
		const close = async () => {
			if (!dialog.open || closing) return;
			closing = true;
			level(sheet);
			dialog.classList.remove('is-shown');
			const animation = animate(false);
			await animation.finished.catch(() => {});
			dialog.close();
			animation.cancel();
			closing = false;
		};

		button.addEventListener('click', open, { signal });
		// however the dialog was closed, bring the small card back
		dialog.addEventListener(
			'close',
			() => {
				dialog.classList.remove('is-shown');
				button.classList.remove('is-open');
				level(sheet);
				if (location.hash === `#${dialog.id}`)
					history.replaceState(history.state, '', location.pathname + location.search);
			},
			{ signal }
		);
		// Escape
		dialog.addEventListener(
			'cancel',
			event => {
				event.preventDefault();
				void close();
			},
			{ signal }
		);
		// the close button, or anywhere outside the card
		dialog.addEventListener(
			'click',
			event => {
				const target = event.target as HTMLElement;
				if (target.closest('[data-close]') || !target.closest('.sheet')) void close();
			},
			{ signal }
		);
		dialog.addEventListener(
			'pointermove',
			event => {
				if (event.pointerType !== 'mouse' || still.matches || closing) return;
				lean(sheet, event.clientX / window.innerWidth, event.clientY / window.innerHeight, 1);
			},
			{ signal }
		);
		dialog.addEventListener('pointerleave', () => level(sheet), { signal });

		button.addEventListener(
			'pointermove',
			event => {
				if (event.pointerType !== 'mouse' || still.matches) return;
				const box = button.getBoundingClientRect();
				lean(button, (event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height, 1.8);
			},
			{ signal }
		);
		button.addEventListener('pointerleave', () => level(button), { signal });

		const openFromAddress = () => {
			if (location.hash === `#${dialog.id}`) open();
		};
		window.addEventListener('hashchange', openFromAddress, { signal });
		openFromAddress();
	});
}

let controller: AbortController | undefined;
document.addEventListener('astro:before-swap', () => controller?.abort());
document.addEventListener('astro:page-load', () => {
	controller?.abort();
	controller = new AbortController();
	const root = document.querySelector<HTMLElement>('[data-career]');
	if (root) initTimeline(root, controller.signal);
});

// a module, so that top level names stay local to this file
export {};
