export interface AppConfig {
  /** Apple iTunes API. */
  readonly itunesBaseUrl: string;
  /** Max time per request before it is aborted. */
  readonly requestTimeoutMs: number;
  /** Retries for network errors, timeouts and 5xx. */
  readonly requestRetries: number;
  /** How long cached data stays valid (1 day). */
  readonly cacheTtlMs: number;
  /** localStorage key prefix; bump the version if the stored format changes. */
  readonly cacheNamespace: string;
}

export const config: AppConfig = Object.freeze({
  itunesBaseUrl: 'https://itunes.apple.com',
  requestTimeoutMs: 10_000,
  requestRetries: 2,
  cacheTtlMs: 24 * 60 * 60 * 1000,
  cacheNamespace: 'podcaster:v1',
});
