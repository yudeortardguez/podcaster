import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';

import { createCache } from './cache';

const DAY = 24 * 60 * 60 * 1000;

const asString = (data: unknown): string => {
  if (typeof data !== 'string') {
    throw new TypeError('Not a string');
  }
  return data;
};

describe('createCache', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: 1_000_000 });
    localStorage.clear();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('returns what was stored, under the namespaced key', () => {
    const cache = createCache({ namespace: 'test:v1', ttlMs: DAY });

    cache.set('greeting', 'hello');

    expect(cache.get('greeting', asString)).toBe('hello');
    expect(localStorage.getItem('test:v1:greeting')).not.toBeNull();
  });

  it('returns undefined for a missing key', () => {
    const cache = createCache({ namespace: 'test:v1', ttlMs: DAY });

    expect(cache.get('missing', asString)).toBeUndefined();
  });

  it('keeps entries until the TTL and removes them after it', () => {
    const cache = createCache({ namespace: 'test:v1', ttlMs: DAY });
    cache.set('greeting', 'hello');

    jest.advanceTimersByTime(DAY - 1);
    expect(cache.get('greeting', asString)).toBe('hello');

    jest.advanceTimersByTime(1);
    expect(cache.get('greeting', asString)).toBeUndefined();
    expect(localStorage.getItem('test:v1:greeting')).toBeNull();
  });

  it('removes entries that no longer match the expected shape', () => {
    const cache = createCache({ namespace: 'test:v1', ttlMs: DAY });
    cache.set('greeting', 42);

    expect(cache.get('greeting', asString)).toBeUndefined();
    expect(localStorage.getItem('test:v1:greeting')).toBeNull();
  });

  it('removes corrupted content', () => {
    const cache = createCache({ namespace: 'test:v1', ttlMs: DAY });
    localStorage.setItem('test:v1:greeting', '{not json');

    expect(cache.get('greeting', asString)).toBeUndefined();
    expect(localStorage.getItem('test:v1:greeting')).toBeNull();
  });

  it('removes the oldest entries beyond the limit, only in its namespace', () => {
    const cache = createCache({ namespace: 'test:v1', ttlMs: DAY, maxEntries: 2 });
    localStorage.setItem('other-app', 'keep me');
    cache.set('a', 'first');
    jest.advanceTimersByTime(1);
    cache.set('b', 'second');
    jest.advanceTimersByTime(1);
    cache.set('c', 'third');

    expect(cache.get('a', asString)).toBeUndefined();
    expect(cache.get('b', asString)).toBe('second');
    expect(cache.get('c', asString)).toBe('third');
    expect(localStorage.getItem('other-app')).toBe('keep me');
  });

  it('does not break when the storage is full or blocked', () => {
    const cache = createCache({ namespace: 'test:v1', ttlMs: DAY });
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    });

    expect(() => {
      cache.set('greeting', 'hello');
    }).not.toThrow();
    expect(cache.get('greeting', asString)).toBeUndefined();
  });
});
