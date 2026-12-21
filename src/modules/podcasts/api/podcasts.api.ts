import { z } from 'zod';

import { createHttpClient } from '@/api/http';
import { config } from '@/config';
import { createCache } from '@/lib/cache';

import {
  podcastDetailSchema,
  podcastSchema,
  type Episode,
  type Podcast,
  type PodcastDetail,
} from '../models/podcast';
import {
  podcastLookupResponseSchema,
  topPodcastsResponseSchema,
  type LookupEpisode,
  type TopPodcastEntry,
} from './itunes.schemas';

export const TOP_PODCASTS_URL = `${config.itunesBaseUrl}/us/rss/toppodcasts/limit=100/genre=1310/json`;

export const podcastLookupUrl = (podcastId: string) =>
  `${config.itunesBaseUrl}/lookup?id=${encodeURIComponent(podcastId)}&media=podcast&entity=podcastEpisode&limit=20`;

const http = createHttpClient({
  timeoutMs: config.requestTimeoutMs,
  retries: config.requestRetries,
});

const topPodcastsCache = createCache({
  namespace: `${config.cacheNamespace}:top`,
  ttlMs: config.cacheTtlMs,
});

const podcastDetailCache = createCache({
  namespace: `${config.cacheNamespace}:podcast`,
  ttlMs: config.cacheTtlMs,
  maxEntries: 50,
});

const toPodcast = (entry: TopPodcastEntry): Podcast => ({
  id: entry.id.attributes['im:id'],
  title: entry['im:name'].label,
  author: entry['im:artist'].label,
  // Images come from smallest to largest.
  imageUrl: entry['im:image'].at(-1)?.label ?? '',
  description: entry.summary?.label ?? '',
});

const toEpisode = (episode: LookupEpisode): Episode => ({
  id: String(episode.trackId),
  title: episode.trackName,
  publishedAt: episode.releaseDate,
  durationMs: episode.trackTimeMillis ?? null,
  description: episode.description ?? '',
  audioUrl: episode.episodeUrl,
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

/**
 * A podcast with its latest episodes, from the cache when it is less than a day old.
 * The lookup has no description, so it comes from the top podcasts.
 */
export async function getPodcastDetail(
  podcastId: string,
  signal: AbortSignal,
): Promise<PodcastDetail> {
  const cached = podcastDetailCache.get(podcastId, (data) => podcastDetailSchema.parse(data));
  if (cached) {
    return cached;
  }

  const [topPodcasts, lookup] = await Promise.all([
    getTopPodcasts(signal),
    http.getJson(podcastLookupUrl(podcastId), { signal }),
  ]);
  const { results } = podcastLookupResponseSchema.parse(lookup);
  const podcast = results.find((result) => result.wrapperType === 'track');
  if (!podcast) {
    throw new Error(`Podcast ${podcastId} not found`);
  }

  const detail: PodcastDetail = {
    id: podcastId,
    title: podcast.collectionName,
    author: podcast.artistName,
    imageUrl: podcast.artworkUrl600,
    description: topPodcasts.find((top) => top.id === podcastId)?.description ?? '',
    episodeCount: podcast.trackCount,
    episodes: results.filter((result) => result.wrapperType === 'podcastEpisode').map(toEpisode),
  };
  podcastDetailCache.set(podcastId, detail);
  return detail;
}
