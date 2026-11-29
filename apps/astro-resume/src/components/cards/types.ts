/**
 * Data model of a collectible card.
 * To change what the pages show, edit the data files only:
 *   - src/components/portfolio/consts.ts (portfolio page)
 *   - src/components/apps/consts.ts      (apps page)
 */

export const elements = {
	architecture: { label: 'Architect', color: '#a78bfa', creature: 'octobyte' },
	ai: { label: 'AI', color: '#f472b6', creature: 'lumoth' },
	web: { label: 'Web', color: '#38bdf8', creature: 'pipwing' },
	mobile: { label: 'Mobile', color: '#818cf8', creature: 'nimbo' },
	data: { label: 'Data', color: '#fbbf24', creature: 'pebblet' },
	library: { label: 'Library', color: '#34d399', creature: 'sproutle' },
	tool: { label: 'Tool', color: '#fb923c', creature: 'cogbug' },
	systems: { label: 'Systems', color: '#94a3b8', creature: 'shellbit' },
	signal: { label: 'Signal', color: '#2dd4bf', creature: 'finray' },
} as const;

export type ElementType = keyof typeof elements;
export type CreatureName = (typeof elements)[ElementType]['creature'];

/** A technology, shown like an attack. `power` (10-100) is how much the project relied on it. */
export type Move = { name: string; power: number };

export type CardLink = { label: string; href: string };

export type CardData = {
	/** also used as the URL anchor, e.g. /portfolio#svg-table */
	id: string;
	title: string;
	/** shown at the top right as "YR 2024" */
	year: number;
	type: ElementType;
	/**
	 * screenshot file names in public/images/thumbs (without ".webp").
	 * Two or more are shown in turn. Without any, the creature is drawn instead.
	 */
	images?: string[];
	/**
	 * Screenshots fill the window and the overflow is cropped.
	 * This chooses the part to keep (CSS object-position). Default: "center top".
	 */
	imagePosition?: string;
	/** overrides the default creature of the type */
	creature?: CreatureName;
	/** short text on the front of the card (about 3 lines) */
	summary: string;
	/** up to 4 fit on the front */
	moves: Move[];
	/** company or context, shown at the bottom of the card */
	origin: string;
	/** back of the card */
	details?: string;
	role?: string;
	devTools?: string;
	links?: CardLink[];
	/** marks work in progress */
	current?: boolean;
};
