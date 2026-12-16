import { createBrowserRouter, type RouteObject } from 'react-router';

import { podcastRoutes } from '@/modules/podcasts';

import { NotFound } from './errors/not-found';
import { RouteErrorScreen } from './errors/route-error-screen';
import { AppLayout, AppLayoutFallback } from './layout/app-layout';

/** Wraps the feature routes in the shared layout, error screen and not-found page. */
export function createAppRoutes(featureRoutes: RouteObject[] = podcastRoutes): RouteObject[] {
  return [
    {
      Component: AppLayout,
      HydrateFallback: AppLayoutFallback,
      // Catches errors in the layout itself.
      ErrorBoundary: RouteErrorScreen,
      children: [
        {
          // Catches errors in a view, inside the layout so the header stays visible.
          ErrorBoundary: RouteErrorScreen,
          children: [...featureRoutes, { path: '*', Component: NotFound }],
        },
      ],
    },
  ];
}

export const createAppRouter = () => createBrowserRouter(createAppRoutes());

export type AppRouter = ReturnType<typeof createAppRouter>;
