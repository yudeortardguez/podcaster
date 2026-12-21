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
