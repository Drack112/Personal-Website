/** the server answered, but not with a success */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly body: unknown,
  ) {
    super(`HTTP ${status}`)
  }
}

interface Options {
  params?: Record<string, string>
  headers?: Record<string, string>
  timeout?: number
}

export async function getJson<T>(url: string, { params, headers, timeout = 10_000 }: Options = {}): Promise<T> {
  const query = params && Object.keys(params).length ? `?${new URLSearchParams(params)}` : ''
  const res = await fetch(url + query, { headers, signal: AbortSignal.timeout(timeout) })
  // an error page may not be JSON; a good answer has to be
  if (!res.ok) throw new HttpError(res.status, await res.json().catch(() => null))
  return res.json() as Promise<T>
}
