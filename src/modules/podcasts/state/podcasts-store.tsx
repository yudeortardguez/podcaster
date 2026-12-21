import {
  createContext,
  use,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react';

import type { Podcast } from '../models/podcast';

type SetTopPodcasts = Dispatch<SetStateAction<Podcast[] | undefined>>;

// Value and setter in separate contexts: components that only set data do not re-render.
const TopPodcastsContext = createContext<Podcast[] | undefined | null>(null);
const SetTopPodcastsContext = createContext<SetTopPodcasts | null>(null);

/** Podcast data shared by every podcast view. */
export function PodcastsProvider({ children }: { readonly children: ReactNode }) {
  const [topPodcasts, setTopPodcasts] = useState<Podcast[]>();

  return (
    <SetTopPodcastsContext value={setTopPodcasts}>
      <TopPodcastsContext value={topPodcasts}>{children}</TopPodcastsContext>
    </SetTopPodcastsContext>
  );
}

/** Undefined until the top podcasts are loaded. */
export function useTopPodcastsState(): Podcast[] | undefined {
  const topPodcasts = use(TopPodcastsContext);
  if (topPodcasts === null) {
    throw new Error('useTopPodcastsState must be used inside <PodcastsProvider>');
  }
  return topPodcasts;
}

export function useSetTopPodcasts(): SetTopPodcasts {
  const setTopPodcasts = use(SetTopPodcastsContext);
  if (!setTopPodcasts) {
    throw new Error('useSetTopPodcasts must be used inside <PodcastsProvider>');
  }
  return setTopPodcasts;
}
