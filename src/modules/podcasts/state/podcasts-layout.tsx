import { Outlet } from 'react-router';

import { PodcastsProvider } from './podcasts-store';

/** Parent route of every podcast view, so the store survives navigation between them. */
export function PodcastsLayout() {
  return (
    <PodcastsProvider>
      <Outlet />
    </PodcastsProvider>
  );
}
