import type { RouteObject } from 'react-router';

import { routePaths } from './paths';
import { PodcastsLayout } from './state/podcasts-layout';

/**
 * Each view is loaded on demand in its own chunk. The router waits for the chunk before
 * leaving the current page, which is what drives the navigation indicator.
 */
export const podcastRoutes: RouteObject[] = [
  {
    Component: PodcastsLayout,
    children: [
      {
        path: routePaths.home,
        lazy: async () => {
          const { HomeView } = await import(
            /* webpackChunkName: "home-view" */ './views/home/home.view'
          );
          return { Component: HomeView };
        },
      },
      {
        path: routePaths.podcast,
        lazy: async () => {
          const { PodcastView } = await import(
            /* webpackChunkName: "podcast-view" */ './views/podcast/podcast.view'
          );
          return { Component: PodcastView };
        },
      },
      {
        path: routePaths.episode,
        lazy: async () => {
          const { EpisodeView } = await import(
            /* webpackChunkName: "episode-view" */ './views/episode/episode.view'
          );
          return { Component: EpisodeView };
        },
      },
    ],
  },
];
