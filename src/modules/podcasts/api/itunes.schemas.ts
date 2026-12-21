import { z } from 'zod';

const label = z.object({ label: z.string() });

/** Only the fields the app uses from the top podcasts feed. */
export const topPodcastsResponseSchema = z.object({
  feed: z.object({
    entry: z.array(
      z.object({
        id: z.object({ attributes: z.object({ 'im:id': z.string() }) }),
        'im:name': label,
        'im:artist': label,
        'im:image': z.array(label),
        summary: label.optional(),
      }),
    ),
  }),
});

export type TopPodcastEntry = z.infer<typeof topPodcastsResponseSchema>['feed']['entry'][number];

const lookupPodcast = z.object({
  wrapperType: z.literal('track'),
  collectionName: z.string(),
  artistName: z.string(),
  artworkUrl600: z.string(),
  trackCount: z.number(),
});

const lookupEpisode = z.object({
  wrapperType: z.literal('podcastEpisode'),
  trackId: z.number(),
  trackName: z.string(),
  releaseDate: z.string(),
  trackTimeMillis: z.number().optional(),
  description: z.string().optional(),
  episodeUrl: z.string(),
});

/** The podcast comes first, followed by its latest episodes. */
export const podcastLookupResponseSchema = z.object({
  results: z.array(z.discriminatedUnion('wrapperType', [lookupPodcast, lookupEpisode])),
});

export type LookupEpisode = z.infer<typeof lookupEpisode>;
