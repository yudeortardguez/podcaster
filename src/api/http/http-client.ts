import { HttpError } from './http-error';

export interface HttpClientOptions {
  /** Each attempt is aborted after this time. */
  readonly timeoutMs: number;
  /** Extra attempts for network errors, timeouts, 5xx and 429. */
  readonly retries: number;
  /** Wait before the first retry; it doubles on every attempt. */
  readonly retryDelayMs?: number;
}

export interface HttpClient {
  /** Returns the body as `unknown`: callers must validate it. */
  getJson(url: string, options?: { signal?: AbortSignal }): Promise<unknown>;
}

/**
 * Errors worth retrying: no connection (`TypeError` from fetch), timeout, 5xx and 429.
 * Not retried: other 4xx, invalid JSON (`SyntaxError`) and requests cancelled by the caller.
 * Checked by name: browser errors are not always instances of this window's `Error` class.
 */
function isTransient(error: unknown): boolean {
  if (error instanceof HttpError) {
    return error.status >= 500 || error.status === 429;
  }
  const name = typeof error === 'object' && error !== null && 'name' in error ? error.name : '';
  return name === 'TypeError' || name === 'TimeoutError';
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function createHttpClient({
  timeoutMs,
  retries,
  retryDelayMs = 300,
}: HttpClientOptions): HttpClient {
  async function request(url: string, signal: AbortSignal | undefined): Promise<unknown> {
    const timeout = AbortSignal.timeout(timeoutMs);
    const response = await fetch(url, {
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    });
    if (!response.ok) {
      throw new HttpError(url, response.status);
    }
    return (await response.json()) as unknown;
  }

  return {
    async getJson(url, { signal } = {}) {
      for (let attempt = 0; ; attempt += 1) {
        try {
          return await request(url, signal);
        } catch (error) {
          if (signal?.aborted || attempt >= retries || !isTransient(error)) {
            throw error;
          }
          await wait(retryDelayMs * 2 ** attempt);
        }
      }
    },
  };
}
