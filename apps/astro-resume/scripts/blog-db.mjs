/**
 * Blog database tool. Reads POSTGRES_URL_NON_POOLING / POSTGRES_URL from the
 * environment, or from .env.local at the repository root.
 *
 *   node scripts/blog-db.mjs migrate        create the blog tables
 *   node scripts/blog-db.mjs set-password   create the writer account or change its password
 */
import { randomBytes, scryptSync } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { connectionOptions } from '../src/server-utils/blog/connection.mjs';

const rootEnv = fileURLToPath(new URL('../../../.env.local', import.meta.url));
if (existsSync(rootEnv)) process.loadEnvFile(rootEnv);

const command = process.argv[2];
if (!['migrate', 'set-password'].includes(command)) {
	console.error('usage: node scripts/blog-db.mjs <migrate|set-password>');
	process.exit(1);
}
const url = process.env.POSTGRES_URL_NON_POOLING || process.env.POSTGRES_URL;
if (!url) {
	console.error('POSTGRES_URL is not set.');
	process.exit(1);
}

/** asks the questions in turn; the answers of hidden ones are not shown */
function prompter() {
	let muted = false;
	const output = new Writable({
		write(chunk, encoding, done) {
			if (!muted) process.stdout.write(chunk, encoding);
			done();
		},
	});
	const readline = createInterface({ input: process.stdin, output, terminal: true });
	return {
		ask: (question, hidden = false) =>
			new Promise(resolve => {
				muted = false;
				readline.question(question, answer => {
					if (hidden) process.stdout.write('\n');
					resolve(answer);
				});
				muted = hidden;
			}),
		close: () => readline.close(),
	};
}

async function setPassword(client) {
	if (!process.stdin.isTTY) throw new Error('Run this in a terminal, so the password can be typed safely.');
	const { ask, close } = prompter();
	try {
		const email = (await ask('Email to log in with: ')).trim().toLowerCase();
		if (!/^[^\s@]+@[^\s@]+$/.test(email)) throw new Error('That is not an email address.');
		const password = await ask('New password (12 characters or more): ', true);
		if (password.length < 12) throw new Error('The password is too short.');
		if (password !== (await ask('Repeat the password: ', true))) throw new Error('The passwords differ.');
		const salt = randomBytes(16);
		const hash = `scrypt:${salt.toString('base64')}:${scryptSync(password, salt, 64).toString('base64')}`;
		await client.query('BEGIN');
		// there is exactly one writer; replacing the account also signs out every session
		await client.query('DELETE FROM blog_admin');
		await client.query('INSERT INTO blog_admin (email, password_hash) VALUES ($1, $2)', [email, hash]);
		await client.query('DELETE FROM blog_login_attempt');
		await client.query('COMMIT');
		console.log(`Done. Log in at /blog/login with ${email}.`);
	} finally {
		close();
	}
}

const client = new pg.Client(connectionOptions(url));
await client.connect();
try {
	if (command === 'migrate') {
		await client.query(readFileSync(new URL('../db/blog.sql', import.meta.url), 'utf8'));
		console.log('Blog tables are ready.');
	} else await setPassword(client);
} catch (error) {
	console.error(error.message);
	process.exitCode = 1;
} finally {
	await client.end();
}
