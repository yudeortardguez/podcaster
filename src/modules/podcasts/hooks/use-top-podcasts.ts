import { useEffect, useState } from 'react';

import { useLoadingTask } from '@/lib/loading';
import { logger } from '@/lib/logger';

import { getTopPodcasts } from '../api/podcasts.api';
import type { Podcast } from '../models/podcast';
import { useSetTopPodcasts, useTopPodcastsState } from '../state/podcasts-store';

/** Top podcasts from the store; loads them (cache first) the first time they are needed. */
export function useTopPodcasts(): Podcast[] | undefined {
  const topPodcasts = useTopPodcastsState();
  const setTopPodcasts = useSetTopPodcasts();
  const [failed, setFailed] = useState(false);

  useLoadingTask(!topPodcasts && !failed);

  useEffect(() => {
    if (topPodcasts) {
      return undefined;
    }
    const controller = new AbortController();
    getTopPodcasts(controller.signal).then(setTopPodcasts, (error: unknown) => {
      if (controller.signal.aborted) return;
      logger.error('Could not load the top podcasts', error);
      setFailed(true);
    });
    return () => {
      controller.abort();
    };
  }, [topPodcasts, setTopPodcasts]);

  return topPodcasts;
}
