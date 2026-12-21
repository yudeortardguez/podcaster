import { useState } from 'react';

import type { Podcast } from '../models/podcast';

/** Lower case and without accents, so "beyonce" finds "Beyoncé". */
const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

/** Filters by title and author as the user types. */
export function usePodcastFilter(podcasts: readonly Podcast[]) {
  const [query, setQuery] = useState('');

  const term = normalize(query.trim());
  const filteredPodcasts = podcasts.filter(
    (podcast) =>
      normalize(podcast.title).includes(term) || normalize(podcast.author).includes(term),
  );

  return { query, setQuery, filteredPodcasts };
}
