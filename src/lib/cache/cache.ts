export interface CacheOptions {
  /** Key prefix, for example `podcaster:v1:podcast`. Namespaces must not prefix each other. */
  readonly namespace: string;
  readonly ttlMs: number;
  /** Beyond this number of entries, the oldest ones are removed. */
  readonly maxEntries?: number;
}

/** Turns stored data back into a typed value, throwing if it does not match (e.g. a Zod `parse`). */
export type Parser<T> = (data: unknown) => T;

export interface Cache {
  get<T>(key: string, parse: Parser<T>): T | undefined;
  set(key: string, data: unknown): void;
}

interface Entry {
  readonly savedAt: number;
  readonly data: unknown;
}

const isEntry = (value: unknown): value is Entry =>
  typeof value === 'object' &&
  value !== null &&
  'data' in value &&
  'savedAt' in value &&
  typeof value.savedAt === 'number';

/**
 * Time-based cache in localStorage. Each value is stored as `{ savedAt, data }`.
 * It never breaks the app: if the storage is blocked or full, the data is just not saved.
 */
export function createCache({
  namespace,
  ttlMs,
  maxEntries = Number.POSITIVE_INFINITY,
}: CacheOptions): Cache {
  const prefix = `${namespace}:`;

  const read = (storageKey: string): Entry | undefined => {
    const value: unknown = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
    return isEntry(value) ? value : undefined;
  };

  function removeOldestBeyondLimit() {
    const savedAt = (key: string) => read(key)?.savedAt ?? 0;
    const keys = Object.keys(localStorage)
      .filter((key) => key.startsWith(prefix))
      .sort((a, b) => savedAt(a) - savedAt(b));

    keys.slice(0, keys.length - maxEntries).forEach((key) => {
      localStorage.removeItem(key);
    });
  }

  return {
    get(key, parse) {
      const storageKey = prefix + key;
      try {
        const entry = read(storageKey);
        if (entry && Date.now() - entry.savedAt < ttlMs) {
          return parse(entry.data);
        }
      } catch {
        // Corrupted, saved by an older version or storage blocked: treated as missing.
      }
      try {
        localStorage.removeItem(storageKey);
      } catch {
        // Storage blocked: nothing to clean.
      }
      return undefined;
    },

    set(key, data) {
      try {
        const entry: Entry = { savedAt: Date.now(), data };
        localStorage.setItem(prefix + key, JSON.stringify(entry));
        removeOldestBeyondLimit();
      } catch {
        // Storage blocked or full: the app keeps working with the data it has in memory.
      }
    },
  };
}
