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
