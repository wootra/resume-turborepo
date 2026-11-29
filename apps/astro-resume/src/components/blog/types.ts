import type { ElementType } from '@/components/cards/types';

/** a technology used in a post; power (10-100) is optional for the file based posts */
export type PostMove = { name: string; power?: number };

export type PostSummary = {
	href: string;
	title: string;
	date: Date;
	type: ElementType;
	moves: PostMove[];
	cover?: string;
	draft?: boolean;
	editHref?: string;
};
