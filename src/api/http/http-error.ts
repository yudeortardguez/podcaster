/** Thrown when the server answers with an error status (4xx or 5xx). */
export class HttpError extends Error {
  override readonly name = 'HttpError';

  constructor(
    readonly url: string,
    readonly status: number,
  ) {
    super(`Request to ${url} failed with status ${String(status)}`);
  }
}
