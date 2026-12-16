/** Route patterns. Build links with `generatePath` from react-router, never by hand. */
export const routePaths = {
  home: '/',
  podcast: '/podcast/:podcastId',
  episode: '/podcast/:podcastId/episode/:episodeId',
} as const;
