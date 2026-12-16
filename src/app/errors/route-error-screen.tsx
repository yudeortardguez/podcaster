import { useEffect } from 'react';
import { Link, useRouteError } from 'react-router';

import { logger } from '@/lib/logger';
import { routePaths } from '@/modules/podcasts';

import { StatusMessage } from '../layout/status-message';

/** Shown when a view fails to load or render (for example a chunk that cannot be downloaded). */
export function RouteErrorScreen() {
  const error = useRouteError();

  useEffect(() => {
    logger.error('Unexpected error while showing the page', error);
  }, [error]);

  return (
    <StatusMessage title="Something went wrong">
      <p>This page could not be shown.</p>
      <Link to={routePaths.home}>Back to the podcast list</Link>
    </StatusMessage>
  );
}
