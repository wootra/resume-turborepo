import { defineConfig } from 'astro/config';
import solid from '@astrojs/solid-js';
import svelte from '@astrojs/svelte';
import tailwind from '@astrojs/tailwind';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';
// import preact from '@astrojs/preact';
// import image from '@astrojs/image';
import vercel from '@astrojs/vercel';
import icon from 'astro-icon';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// local development: server code reads the database address from the repository's .env.local
const rootEnv = fileURLToPath(new URL('../../.env.local', import.meta.url));
if (existsSync(rootEnv)) process.loadEnvFile(rootEnv);

// https://astro.build/config
export default defineConfig({
	output: 'static',
	site: 'https://www.sh-jun.com',
	// the resume page became the career page
	redirects: {
		'/resume': '/career',
		'/resume/pdfgen.pdf': '/career',
		'/resume/simple.pdf': '/career',
	},
	adapter: vercel({
		includeFiles: [
			'assets/fonts3d/droid_sans_bold.typeface.json',
			'assets/textures/stone.jpg',
			'assets/textures/f-texture.png',
			'assets/textures/profile-photo150.png',
		],
		// imagesConfig: {
		//     cacheDir: '.astro/cache',
		// },
	}),

	integrations: [
		tailwind({
			nesting: true,
		}), // image({
		//     cacheDir: '.astro/cache',
		// }),
		solid({
			include: ['**/solid-games/**/*'],
		}),
		react({
			include: [
				'**/react-games/**/*',
				'**/react/**/*',
				'**/react-apps/**/*',
				'**/react-libraries/**/*',
			],
		}), // preact({
		//     compat: true,
		// }),
		mdx({
			syntaxHighlight: true,
		}),
		svelte({}),
		icon(),
		sitemap(),
	],
});
