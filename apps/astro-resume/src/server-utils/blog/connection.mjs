/**
 * Connection options for node-postgres.
 * A hosted database is always reached over verified TLS, whether or not the address says so
 * (the address configured on Vercel has no sslmode). A database on this machine is not.
 * Plain JavaScript, so that scripts/blog-db.mjs can use it too.
 *
 * @param {string} address
 */
export function connectionOptions(address) {
	const url = new URL(address);
	const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
	// sslmode in the address would override the ssl option
	url.searchParams.delete('sslmode');
	return { connectionString: url.toString(), ssl: local ? false : { rejectUnauthorized: true } };
}
