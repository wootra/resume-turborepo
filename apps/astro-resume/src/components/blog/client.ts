/** Calls a blog endpoint and returns its answer, or throws its error message. */
export async function send<T = Record<string, unknown>>(url: string, body: unknown, method = 'POST'): Promise<T> {
	const response = await fetch(url, {
		method,
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify(body),
	});
	const answer = await response.json().catch(() => ({}));
	if (!response.ok) throw new Error(answer.error ?? `The request failed (${response.status}).`);
	return answer as T;
}
