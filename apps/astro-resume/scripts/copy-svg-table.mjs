// Serves apps/svg-table-docs under https://www.sh-jun.com/svg-table
// by copying its static build into this app's public directory.
import { execSync } from 'node:child_process';
import { cpSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../..', import.meta.url));
const from = `${root}apps/svg-table-docs/dist`;
const to = `${root}apps/astro-resume/public/svg-table`;

// turbo builds the docs first (see devDependencies). Without turbo, build here.
if (!process.env.TURBO_HASH) {
    execSync('pnpm --filter "svg-table-docs..." run build', {
        cwd: root,
        stdio: 'inherit',
    });
}

rmSync(to, { recursive: true, force: true });
cpSync(from, to, { recursive: true });
