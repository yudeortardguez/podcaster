import { z } from 'zod';

import { createHttpClient } from '@/api/http';
import { config } from '@/config';
import { createCache } from '@/lib/cache';

import { podcastSchema, type Podcast } from '../models/podcast';
import { topPodcastsResponseSchema, type TopPodcastEntry } from './itunes.schemas';

export const TOP_PODCASTS_URL = `${config.itunesBaseUrl}/us/rss/toppodcasts/limit=100/genre=1310/json`;

const http = createHttpClient({
  timeoutMs: config.requestTimeoutMs,
  retries: config.requestRetries,
});

const topPodcastsCache = createCache({
  namespace: `${config.cacheNamespace}:top`,
  ttlMs: config.cacheTtlMs,
});

const toPodcast = (entry: TopPodcastEntry): Podcast => ({
  id: entry.id.attributes['im:id'],
  title: entry['im:name'].label,
  author: entry['im:artist'].label,
  // Images come from smallest to largest.
  imageUrl: entry['im:image'].at(-1)?.label ?? '',
  description: entry.summary?.label ?? '',
});

/** Top 100 music podcasts, from the cache when it is less than a day old. */
export async function getTopPodcasts(signal: AbortSignal): Promise<Podcast[]> {
  const cached = topPodcastsCache.get('podcasts', (data) => z.array(podcastSchema).parse(data));
  if (cached) {
    return cached;
  }

  const response = topPodcastsResponseSchema.parse(
    await http.getJson(TOP_PODCASTS_URL, { signal }),
  );
  const podcasts = response.feed.entry.map(toPodcast);
  topPodcastsCache.set('podcasts', podcasts);
  return podcasts;
}
