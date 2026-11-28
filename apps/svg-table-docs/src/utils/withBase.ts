// The site is served under a sub path (`base` in astro.config.mjs),
// so every root-relative link has to be prefixed with it.
const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export const withBase = (path: string) => `${base}${path}`;
