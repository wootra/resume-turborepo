import type { AstroCookies } from 'astro';
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { query } from './db';

const COOKIE = 'blog_session';
const SESSION_DAYS = 14;
/** failed logins allowed within the window, per address and in total */
const LIMIT = { perIp: 5, total: 30, minutes: 15 };

const derive = promisify(scrypt) as (password: string, salt: Buffer, length: number) => Promise<Buffer>;
const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

async function matches(password: string, stored: string | undefined) {
	// without an account, still spend the same time
	const [, salt, hash] = (stored ?? `scrypt:AAAA:${Buffer.alloc(64).toString('base64')}`).split(':');
	const expected = Buffer.from(hash, 'base64');
	const actual = await derive(password, Buffer.from(salt, 'base64'), expected.length);
	return timingSafeEqual(actual, expected) && stored !== undefined;
}

export type LoginResult = 'ok' | 'wrong' | 'locked';

export async function login(cookies: AstroCookies, ip: string, email: string, password: string): Promise<LoginResult> {
	// the attempt is recorded first, so that parallel requests are counted too
	await query('INSERT INTO blog_login_attempt (ip) VALUES ($1)', [ip]);
	const [count] = await query<{ mine: number; total: number }>(
		`SELECT count(*) FILTER (WHERE ip = $1)::int AS mine, count(*)::int AS total
		 FROM blog_login_attempt WHERE at > now() - make_interval(mins => $2)`,
		[ip, LIMIT.minutes]
	);
	if (count.mine > LIMIT.perIp || count.total > LIMIT.total) return 'locked';

	const [admin] = await query<{ email: string; password_hash: string }>(
		'SELECT email, password_hash FROM blog_admin WHERE email = $1',
		[email.trim().toLowerCase()]
	);
	if (!(await matches(password, admin?.password_hash))) return 'wrong';

	await query(`DELETE FROM blog_login_attempt WHERE ip = $1 OR at < now() - interval '1 day'`, [ip]);
	await query('DELETE FROM blog_session WHERE expires_at < now()');
	const token = randomBytes(32).toString('base64url');
	await query(
		'INSERT INTO blog_session (token_hash, email, expires_at) VALUES ($1, $2, now() + make_interval(days => $3))',
		[sha256(token), admin.email, SESSION_DAYS]
	);
	cookies.set(COOKIE, token, {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		secure: import.meta.env.PROD,
		maxAge: SESSION_DAYS * 24 * 60 * 60,
	});
	return 'ok';
}

/** The email of the logged in writer, or undefined. */
export async function currentWriter(cookies: AstroCookies) {
	const token = cookies.get(COOKIE)?.value;
	if (!token) return undefined;
	const [session] = await query<{ email: string }>(
		'SELECT email FROM blog_session WHERE token_hash = $1 AND expires_at > now()',
		[sha256(token)]
	);
	return session?.email;
}

export async function logout(cookies: AstroCookies) {
	const token = cookies.get(COOKIE)?.value;
	if (token) await query('DELETE FROM blog_session WHERE token_hash = $1', [sha256(token)]);
	cookies.delete(COOKIE, { path: '/' });
}
