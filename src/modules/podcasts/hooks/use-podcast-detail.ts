import { useEffect, useState } from 'react';

import { useLoadingTask } from '@/lib/loading';
import { logger } from '@/lib/logger';

import { getPodcastDetail } from '../api/podcasts.api';
import type { PodcastDetail } from '../models/podcast';
import { usePodcastsState, useSetPodcastsState } from '../state/podcasts-store';

/** A podcast with its episodes from the store; loads it (cache first) the first time. */
export function usePodcastDetail(podcastId: string): PodcastDetail | undefined {
  const detail = usePodcastsState().details[podcastId];
  const setState = useSetPodcastsState();
  const [failedId, setFailedId] = useState<string>();

  useLoadingTask(!detail && failedId !== podcastId);

  useEffect(() => {
    if (detail) {
      return undefined;
    }
    const controller = new AbortController();
    getPodcastDetail(podcastId, controller.signal).then(
      (loaded) => {
        setState((state) => ({ ...state, details: { ...state.details, [podcastId]: loaded } }));
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        logger.error(`Could not load the podcast ${podcastId}`, error);
        setFailedId(podcastId);
      },
    );
    return () => {
      controller.abort();
    };
  }, [detail, podcastId, setState]);

  return detail;
}
