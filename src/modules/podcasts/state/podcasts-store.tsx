import {
  createContext,
  use,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react';

import type { Podcast, PodcastDetail } from '../models/podcast';

export interface PodcastsState {
  /** Undefined until loaded. */
  readonly topPodcasts?: Podcast[];
  /** Loaded podcast details, by podcast id. */
  readonly details: Readonly<Record<string, PodcastDetail>>;
}

type SetPodcastsState = Dispatch<SetStateAction<PodcastsState>>;

// State and setter in separate contexts: components that only set data do not re-render.
const PodcastsStateContext = createContext<PodcastsState | null>(null);
const SetPodcastsStateContext = createContext<SetPodcastsState | null>(null);

/** Podcast data shared by every podcast view. */
export function PodcastsProvider({ children }: { readonly children: ReactNode }) {
  const [state, setState] = useState<PodcastsState>({ details: {} });

  return (
    <SetPodcastsStateContext value={setState}>
      <PodcastsStateContext value={state}>{children}</PodcastsStateContext>
    </SetPodcastsStateContext>
  );
}

export function usePodcastsState(): PodcastsState {
  const state = use(PodcastsStateContext);
  if (!state) {
    throw new Error('usePodcastsState must be used inside <PodcastsProvider>');
  }
  return state;
}

export function useSetPodcastsState(): SetPodcastsState {
  const setState = use(SetPodcastsStateContext);
  if (!setState) {
    throw new Error('useSetPodcastsState must be used inside <PodcastsProvider>');
  }
  return setState;
}
