/**
 * Card carousel.
 * `position` is a float index of the selected card; every card is placed relative to it.
 * Wide screens spread the cards side by side, narrow screens stack them like a deck.
 */

const WIDE_QUERY = '(min-width: 768px)';
/** pointer travel (px) before a press becomes a drag */
const DRAG_THRESHOLD = 8;
/** cards farther than this from the selected one are not painted */
const VISIBLE_RANGE = { wide: 4, narrow: 3 };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function initDeck(root: HTMLElement, signal: AbortSignal) {
	const stage = root.querySelector<HTMLElement>('.stage')!;
	const slots = Array.from(root.querySelectorAll<HTMLLIElement>('.slot'));
	const status = root.querySelector<HTMLElement>('[data-status]')!;
	const range = root.querySelector<HTMLInputElement>('input[type="range"]')!;
	const prev = root.querySelector<HTMLButtonElement>('[data-prev]')!;
	const next = root.querySelector<HTMLButtonElement>('[data-next]')!;
	if (!slots.length) return;

	const wide = window.matchMedia(WIDE_QUERY);
	const last = slots.length - 1;
	const hashIndex = () => slots.findIndex(slot => `#${slot.id}` === decodeURIComponent(location.hash));

	let selected = Math.max(0, hashIndex());
	let position = selected;

	const layout = () => {
		const width = slots[0].offsetWidth;
		const isWide = wide.matches;
		slots.forEach((slot, index) => {
			const d = index - position;
			const far = Math.abs(d);
			const near = clamp(d, -1, 1);
			let transform: string;
			if (isWide) {
				// side by side: no overlap, the neighbours turn slightly toward the selected card
				const x = d * width * 1.04 + near * width * 0.08;
				const scale = 1 - Math.min(far, 1) * 0.12;
				transform = `translate3d(${x}px, 0, ${-Math.min(far, 1) * 60}px) rotateY(${-near * 14}deg) scale(${scale})`;
			} else {
				// fanned deck: cards overlap and peek out on both sides
				const spread = near * Math.min(far, 1) * width * 0.12 + clamp(d - near, -2, 2) * width * 0.07;
				const scale = 1 - Math.min(far, 3) * 0.065;
				const angle = clamp(d, -3, 3) * 4.5;
				transform = `translate3d(${spread}px, ${Math.min(far, 3) * 6}px, 0) rotate(${angle}deg) scale(${scale})`;
			}
			slot.style.transform = transform;
			slot.style.zIndex = String(1000 - Math.round(far * 10));
			const range = VISIBLE_RANGE[isWide ? 'wide' : 'narrow'];
			slot.style.visibility = far > range + 0.5 ? 'hidden' : 'visible';
			// lazy images are not requested while hidden with display: none
			slot.classList.toggle('is-far', far > range + 1.5);
		});
	};

	const unflip = (slot: HTMLElement) => {
		slot.classList.remove('is-flipped');
		slot.querySelector('.front')?.removeAttribute('inert');
		slot.querySelector('.back')?.setAttribute('inert', '');
	};

	const mark = () => {
		slots.forEach((slot, index) => {
			const active = index === selected;
			slot.classList.toggle('is-active', active);
			const card = slot.querySelector<HTMLElement>('.card')!;
			if (active) card.setAttribute('aria-current', 'true');
			else {
				card.removeAttribute('aria-current');
				unflip(slot);
				resetTilt(card);
			}
			// only the selected card's links are reachable with the keyboard
			slot.querySelectorAll<HTMLElement>('a, button').forEach(el => (el.tabIndex = active ? 0 : -1));
		});
		status.textContent = `${selected + 1} / ${slots.length} · ${slots[selected].dataset.title}`;
		range.value = String(selected);
		prev.disabled = selected === 0;
		next.disabled = selected === last;
	};

	const select = (index: number) => {
		selected = clamp(Math.round(index), 0, last);
		position = selected;
		mark();
		layout();
	};

	/* ---------- 3D tilt following the mouse ---------- */
	const resetTilt = (card: HTMLElement) => {
		card.style.removeProperty('--rx');
		card.style.removeProperty('--ry');
		card.style.removeProperty('--mx');
		card.style.removeProperty('--my');
	};
	const tilt = (event: PointerEvent) => {
		if (event.pointerType !== 'mouse') return;
		const card = slots[selected].querySelector<HTMLElement>('.card')!;
		const box = card.getBoundingClientRect();
		const x = (event.clientX - box.left) / box.width;
		const y = (event.clientY - box.top) / box.height;
		if (x < 0 || x > 1 || y < 0 || y > 1) return resetTilt(card);
		card.style.setProperty('--rx', `${(0.5 - y) * 12}deg`);
		card.style.setProperty('--ry', `${(x - 0.5) * 14}deg`);
		card.style.setProperty('--mx', `${x * 100}%`);
		card.style.setProperty('--my', `${y * 100}%`);
	};

	/* ---------- drag / swipe ---------- */
	let drag: { id: number; x: number; y: number; from: number; time: number; moved: boolean } | undefined;
	let suppressClick = false;

	/** px of travel that equals one card */
	const step = () => slots[0].offsetWidth * (wide.matches ? 1.04 : 0.5);

	stage.addEventListener(
		'pointerdown',
		event => {
			if (!event.isPrimary || event.button !== 0) return;
			suppressClick = false;
			drag = {
				id: event.pointerId,
				x: event.clientX,
				y: event.clientY,
				from: position,
				time: event.timeStamp,
				moved: false,
			};
		},
		{ signal }
	);

	stage.addEventListener(
		'pointermove',
		event => {
			if (!drag) return tilt(event);
			if (event.pointerId !== drag.id) return;
			const dx = event.clientX - drag.x;
			if (!drag.moved) {
				if (Math.abs(dx) < DRAG_THRESHOLD || Math.abs(dx) < Math.abs(event.clientY - drag.y)) return;
				drag.moved = true;
				stage.setPointerCapture(drag.id);
				root.classList.add('is-dragging');
			}
			// resist a little past both ends
			const raw = drag.from - dx / step();
			position = raw < 0 ? raw * 0.3 : raw > last ? last + (raw - last) * 0.3 : raw;
			const nearest = clamp(Math.round(position), 0, last);
			if (nearest !== selected) {
				selected = nearest;
				mark();
			}
			layout();
		},
		{ signal }
	);

	const release = (event: PointerEvent) => {
		if (!drag || event.pointerId !== drag.id) return;
		const { moved, x, from, time } = drag;
		drag = undefined;
		if (!moved) return;
		suppressClick = true;
		root.classList.remove('is-dragging');
		const dx = event.clientX - x;
		let target = Math.round(position);
		// a quick short flick still moves one card
		const flick = event.timeStamp - time < 300 && Math.abs(dx) > 30;
		if (flick && target === Math.round(from)) target -= Math.sign(dx);
		select(target);
	};
	stage.addEventListener('pointerup', release, { signal });
	stage.addEventListener('pointercancel', release, { signal });
	stage.addEventListener('pointerleave', () => resetTilt(slots[selected].querySelector<HTMLElement>('.card')!), {
		signal,
	});
	stage.addEventListener('dragstart', event => event.preventDefault(), { signal });

	/* ---------- click: select a card, or flip the selected one ---------- */
	stage.addEventListener(
		'click',
		event => {
			if (suppressClick) {
				suppressClick = false;
				event.preventDefault();
				event.stopPropagation();
				return;
			}
			const target = event.target as HTMLElement;
			const slot = target.closest<HTMLLIElement>('.slot');
			if (!slot) return;
			const index = slots.indexOf(slot);
			if (index !== selected) {
				event.preventDefault();
				select(index);
				return;
			}
			if (target.closest('a')) return;
			const back = slot.querySelector('.back');
			const flipButton = target.closest('button.flip');
			// tapping the card flips it; on the back only the button does, so the text can be scrolled
			if (!back || (!flipButton && slot.classList.contains('is-flipped'))) return;
			const flipped = slot.classList.toggle('is-flipped');
			slot.querySelector('.front')!.toggleAttribute('inert', flipped);
			back.toggleAttribute('inert', !flipped);
			if (flipButton) {
				const side = flipped ? back : slot.querySelector('.front')!;
				side.querySelector<HTMLElement>('button.flip')?.focus({ preventScroll: true });
			}
		},
		{ signal, capture: true }
	);

	/* ---------- keyboard, wheel, controls ---------- */
	stage.addEventListener(
		'focusin',
		event => {
			if (drag) return;
			const slot = (event.target as HTMLElement).closest<HTMLLIElement>('.slot');
			// keyboard focus only; pointer selection is handled by the click handler
			if (slot && (event.target as HTMLElement).matches(':focus-visible')) {
				const index = slots.indexOf(slot);
				if (index !== selected) select(index);
			}
			stage.scrollLeft = 0;
		},
		{ signal }
	);

	document.addEventListener(
		'keydown',
		event => {
			if (event.altKey || event.ctrlKey || event.metaKey) return;
			if (event.target === range) return;
			const moveTo = { ArrowLeft: selected - 1, ArrowRight: selected + 1, Home: 0, End: last }[event.key];
			if (moveTo !== undefined) {
				event.preventDefault();
				const hadFocus = stage.contains(document.activeElement);
				select(moveTo);
				if (hadFocus) slots[selected].querySelector<HTMLElement>('.card')!.focus({ preventScroll: true });
				return;
			}
			const card = event.target as HTMLElement;
			if ((event.key === 'Enter' || event.key === ' ') && card.classList.contains('card')) {
				event.preventDefault();
				card.click();
			}
		},
		{ signal }
	);

	let wheelTotal = 0;
	let wheelLockedUntil = 0;
	stage.addEventListener(
		'wheel',
		event => {
			const scrollable = (event.target as HTMLElement).closest('.is-flipped .scroll');
			if (scrollable && Math.abs(event.deltaY) > Math.abs(event.deltaX)) return;
			if (event.ctrlKey) return; // pinch zoom
			event.preventDefault();
			if (event.timeStamp < wheelLockedUntil) return;
			wheelTotal += Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
			if (Math.abs(wheelTotal) < 40) return;
			select(selected + Math.sign(wheelTotal));
			wheelTotal = 0;
			wheelLockedUntil = event.timeStamp + 220;
		},
		{ signal, passive: false }
	);

	prev.addEventListener('click', () => select(selected - 1), { signal });
	next.addEventListener('click', () => select(selected + 1), { signal });
	range.addEventListener('input', () => select(Number(range.value)), { signal });
	window.addEventListener('resize', layout, { signal });
	window.addEventListener(
		'hashchange',
		() => {
			const index = hashIndex();
			if (index >= 0) select(index);
		},
		{ signal }
	);

	root.classList.add('is-ready');
	select(selected);
	stage.scrollLeft = 0;
	// enable transitions only after the first placement
	requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('is-animated')));
}

let controller: AbortController | undefined;

document.addEventListener('astro:page-load', () => {
	controller?.abort();
	controller = new AbortController();
	const { signal } = controller;
	document.querySelectorAll<HTMLElement>('[data-deck]').forEach(root => initDeck(root, signal));
});

// a module, so that top level names stay local to this file
export {};
