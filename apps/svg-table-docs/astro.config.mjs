import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import solidJs from '@astrojs/solid-js';

// https://astro.build/config
export default defineConfig({
	integrations: [
		react({
			include: ['**/*.tsx', '**/*.ts'],
			exclude: ['**/solid.*', '**/solid/*', '**/*-solid/**/*.*'],
		}),
		mdx({
			
		}),
		solidJs({
			include: ['**/solid.*', '**/solid/*', '**/*-solid/**/*.*'],
		}),
		sitemap(),
	],
	site: 'https://www.sh-jun.com',
	base: '/svg-table',
	vite: {
		ssr: {
			// The published packages use extensionless ESM imports, which Node
			// cannot load directly, so let Vite bundle them.
			noExternal: [/@shjeon0730\/svg-table/],
		},
	},
});
