import { describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react';

import type { Podcast } from '../models/podcast';
import { usePodcastFilter } from './use-podcast-filter';

const podcast = (title: string, author: string): Podcast => ({
  id: title,
  title,
  author,
  imageUrl: '',
  description: '',
});

const podcasts = [
  podcast('Song Exploder', 'Hrishikesh Hirway'),
  podcast('Música Nueva', 'Beyoncé'),
];

function filterBy(query: string) {
  const { result } = renderHook(() => usePodcastFilter(podcasts));
  act(() => {
    result.current.setQuery(query);
  });
  return result.current.filteredPodcasts.map((p) => p.title);
}

describe('usePodcastFilter', () => {
  it('returns every podcast with an empty query', () => {
    expect(filterBy('  ')).toEqual(['Song Exploder', 'Música Nueva']);
  });

  it('matches the title and the author', () => {
    expect(filterBy('exploder')).toEqual(['Song Exploder']);
    expect(filterBy('hirway')).toEqual(['Song Exploder']);
  });

  it('ignores case and accents', () => {
    expect(filterBy('MUSICA')).toEqual(['Música Nueva']);
    expect(filterBy('beyonce')).toEqual(['Música Nueva']);
  });
});
