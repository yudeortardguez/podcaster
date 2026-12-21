import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { http, HttpResponse } from 'msw';

import { server } from '@mocks/server';

import { getPodcastDetail, getTopPodcasts, TOP_PODCASTS_URL } from './podcasts.api';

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

describe('getPodcastDetail', () => {
  const NPR_MUSIC = '79687345';

  beforeEach(() => {
    server.events.removeAllListeners();
  });

  it('maps the lookup to a podcast with its episodes', async () => {
    const podcast = await getPodcastDetail(NPR_MUSIC, signal);

    expect(podcast).toMatchObject({
      id: NPR_MUSIC,
      title: 'NPR Music',
      author: 'NPR',
      description: expect.stringContaining('NPR Music'),
      episodeCount: 510,
    });
    expect(podcast.episodes).toHaveLength(3);
    expect(podcast.episodes[0]).toEqual({
      id: '1000807749138',
      title: "Unpacking NPR Music's song of the year",
      publishedAt: '2026-12-16T10:12:00Z',
      durationMs: 1_830_000,
      description: expect.any(String),
      audioUrl: expect.stringContaining('.mp3'),
    });
    expect(podcast.episodes[2]?.durationMs).toBeNull();
  });

  it('asks the API for each podcast only once a day', async () => {
    const lookups = { count: 0 };
    server.events.on('request:start', ({ request }) => {
      if (request.url.includes('/lookup')) lookups.count += 1;
    });

    await getPodcastDetail(NPR_MUSIC, signal);
    await getPodcastDetail(NPR_MUSIC, signal);
    expect(lookups.count).toBe(1);

    await getPodcastDetail('123', signal);
    expect(lookups.count).toBe(2);
  });

  it('fails when the podcast does not exist', async () => {
    server.use(
      http.get('https://itunes.apple.com/lookup', () =>
        HttpResponse.json({ resultCount: 0, results: [] }),
      ),
    );

    await expect(getPodcastDetail('0', signal)).rejects.toThrow('Podcast 0 not found');
  });
});
