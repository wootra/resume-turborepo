import pg from 'pg';
import { connectionOptions } from './connection.mjs';

let pool: pg.Pool | undefined;

/** Runs one parameterized query. The connection string is read at run time, never bundled. */
export async function query<T extends pg.QueryResultRow = pg.QueryResultRow>(text: string, values: unknown[] = []) {
	if (!pool) {
		const url = process.env.POSTGRES_URL;
		if (!url) throw new Error('POSTGRES_URL is not set');
		pool = new pg.Pool({
			...connectionOptions(url),
			max: 3,
			idleTimeoutMillis: 10_000,
			connectionTimeoutMillis: 10_000,
		});
		// an idle connection closed by the server must not crash the process
		pool.on('error', error => console.error('database connection:', error.message));
	}
	return (await pool.query<T>(text, values)).rows;
}
