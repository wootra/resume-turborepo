import type { CardData, Move } from '@/components/cards/types';

const moves = (...list: [string, number][]): Move[] => list.map(([name, power]) => ({ name, power }));
const source = (path: string) => ({
	label: 'Source',
	href: `https://github.com/wootra/resume-turborepo/tree/main/${path}`,
});

export const apps: CardData[] = [
	{
		id: 'todo-list',
		title: 'HTMX Todo List',
		year: 2026,
		type: 'web',
		images: ['todo-list'],
		imagePosition: 'left center',
		origin: 'Toy project',
		summary: 'A toy project to play with HTMX.',
		moves: moves(['HTMX', 80], ['Astro', 60]),
		links: [
			{ label: 'Play', href: 'https://resume-utils.vercel.app/todo-list' },
			source('apps/astro-utils/src/components/app-comps/todo-list'),
		],
	},
	{
		id: '3d-samples',
		title: 'Three.js Samples',
		year: 2024,
		type: 'signal',
		images: ['threejs'],
		creature: 'nimbo',
		origin: 'Toy project',
		summary: 'Playing with Three.js and 3D algorithms.',
		moves: moves(['Three.js', 90], ['React 18', 60]),
		links: [
			{ label: 'Play', href: '/games/threejs' },
			source('apps/astro-resume/src/components/games/react-games/threejs'),
		],
	},
	{
		id: 'spot-it-game',
		title: 'Spot It! Game',
		year: 2023,
		type: 'ai',
		images: ['spot-it'],
		origin: 'Game',
		summary: 'A reproduction of the famous board game Spot It.',
		moves: moves(['Solid.js', 80], ['Combinatorics', 90]),
		details: 'The algorithm of the game is extremely complex. It took me a long time to figure it out.',
		links: [
			{ label: 'Play', href: '/games/spot-it' },
			source('apps/astro-resume/src/components/games/solid-games/SpotIt'),
		],
	},
	{
		id: 'snake-game',
		title: 'Snake Game',
		year: 2023,
		type: 'library',
		images: ['snake-game'],
		origin: 'Game',
		summary: 'A toy project to test AI generated code.',
		moves: moves(['Solid.js', 70], ['Canvas', 80]),
		details: 'I had to make many adjustments to fix the bugs in different situations.',
		links: [
			{ label: 'Play', href: '/games/snake' },
			source('apps/astro-resume/src/components/games/solid-games/SnakeGame'),
		],
	},
	{
		id: 'svg-designer',
		title: 'SVG Designer',
		year: 2023,
		type: 'tool',
		images: ['svg-designer'],
		origin: 'Open source',
		summary: 'A simple tool to create SVG images on the web.',
		moves: moves(['React 16', 70], ['SVG', 90], ['Canvas', 60]),
		links: [
			{ label: 'Play', href: 'https://svg-designer-snowy.vercel.app/' },
			{ label: 'GitHub', href: 'https://github.com/wootra/react-svg-designer' },
		],
	},
	{
		id: 'svg-gen-util',
		title: 'SVG Gen Util',
		year: 2023,
		type: 'library',
		images: ['svg-gen-util'],
		creature: 'cogbug',
		origin: 'Open source',
		summary: 'SVG generation split out of Horseshoe Chart into its own package.',
		moves: moves(['JavaScript', 80], ['React', 50], ['SVG', 90]),
		details: 'A great experience in publishing a new npm package and learning SVG.',
		links: [
			{ label: 'GitLab', href: 'https://gitlab.com/shjeon0730/svg-gen-utils' },
			{ label: 'npm', href: 'https://www.npmjs.com/package/@shjeon0730/svg-gen-utils' },
		],
	},
	{
		id: 'horse-shoe-chart',
		title: 'Horseshoe Chart',
		year: 2020,
		type: 'data',
		images: ['horseshoe'],
		origin: 'Open source',
		summary: 'The horseshoe shaped chart I needed and could not find.',
		moves: moves(['JavaScript', 80], ['SVG', 90], ['React', 50]),
		links: [
			{ label: 'GitLab', href: 'https://gitlab.com/shjeon0730/horseshoe-chart' },
			{ label: 'npm', href: 'https://www.npmjs.com/package/@shjeon0730/horseshoe-chart' },
		],
	},
];
