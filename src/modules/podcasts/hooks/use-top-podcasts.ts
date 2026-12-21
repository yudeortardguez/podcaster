import { useEffect, useState } from 'react';

import { useLoadingTask } from '@/lib/loading';
import { logger } from '@/lib/logger';

import { getTopPodcasts } from '../api/podcasts.api';
import type { Podcast } from '../models/podcast';
import { usePodcastsState, useSetPodcastsState } from '../state/podcasts-store';

/** Top podcasts from the store; loads them (cache first) the first time they are needed. */
export function useTopPodcasts(): Podcast[] | undefined {
  const { topPodcasts } = usePodcastsState();
  const setState = useSetPodcastsState();
  const [failed, setFailed] = useState(false);

  useLoadingTask(!topPodcasts && !failed);

  useEffect(() => {
    if (topPodcasts) {
      return undefined;
    }
    const controller = new AbortController();
    getTopPodcasts(controller.signal).then(
      (loaded) => {
        setState((state) => ({ ...state, topPodcasts: loaded }));
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        logger.error('Could not load the top podcasts', error);
        setFailed(true);
      },
    );
    return () => {
      controller.abort();
    };
  }, [topPodcasts, setState]);

  return topPodcasts;
}
