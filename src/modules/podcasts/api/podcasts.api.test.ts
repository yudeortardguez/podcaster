import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { http, HttpResponse } from 'msw';

import { server } from '@mocks/server';

import { getTopPodcasts, TOP_PODCASTS_URL } from './podcasts.api';

const signal = new AbortController().signal;

function countRequests() {
  const calls = { count: 0 };
  server.events.on('request:start', () => {
    calls.count += 1;
  });
  return calls;
}

describe('getTopPodcasts', () => {
  beforeEach(() => {
    server.events.removeAllListeners();
  });

  it('maps the feed to podcasts', async () => {
    const podcasts = await getTopPodcasts(signal);

    expect(podcasts).toHaveLength(3);
    expect(podcasts[2]).toEqual({
      id: expect.any(String),
      title: 'NPR Music',
      author: 'NPR',
      imageUrl: expect.stringContaining('170x170'),
      description: expect.any(String),
    });
  });

  it('asks the API only once a day', async () => {
    jest.useFakeTimers({ doNotFake: ['queueMicrotask', 'nextTick', 'setImmediate'] });
    const calls = countRequests();

    await getTopPodcasts(signal);
    await getTopPodcasts(signal);
    expect(calls.count).toBe(1);

    jest.advanceTimersByTime(24 * 60 * 60 * 1000);
    await getTopPodcasts(signal);
    expect(calls.count).toBe(2);

    jest.useRealTimers();
  });

  it('rejects a response with an unexpected shape', async () => {
    server.use(http.get(TOP_PODCASTS_URL, () => HttpResponse.json({ feed: {} })));

    await expect(getTopPodcasts(signal)).rejects.toMatchObject({ name: 'ZodError' });
  });
});
