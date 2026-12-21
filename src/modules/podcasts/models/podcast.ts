import { z } from 'zod';

/** Also validates the podcasts read back from the cache. */
export const podcastSchema = z.object({
  id: z.string(),
  title: z.string(),
  author: z.string(),
  imageUrl: z.string(),
  description: z.string(),
});

export type Podcast = z.infer<typeof podcastSchema>;

export const episodeSchema = z.object({
  id: z.string(),
  title: z.string(),
  /** ISO date. */
  publishedAt: z.string(),
  /** Null when Apple does not give it. */
  durationMs: z.number().nullable(),
  /** May contain HTML. */
  description: z.string(),
  audioUrl: z.string(),
});

export type Episode = z.infer<typeof episodeSchema>;

export const podcastDetailSchema = podcastSchema.extend({
  /** Episodes the podcast has in total; `episodes` holds only the latest ones. */
  episodeCount: z.number(),
  episodes: z.array(episodeSchema),
});

export type PodcastDetail = z.infer<typeof podcastDetailSchema>;
