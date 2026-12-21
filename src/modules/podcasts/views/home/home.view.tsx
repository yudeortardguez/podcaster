import { useId } from 'react';

import { usePodcastFilter, useTopPodcasts } from '../../hooks';
import { PodcastCard } from './components/podcast-card';

import styles from './home.module.css';

export function HomeView() {
  const podcasts = useTopPodcasts();
  const { query, setQuery, filteredPodcasts } = usePodcastFilter(podcasts ?? []);
  const filterId = useId();

  return (
    <section aria-label="Podcasts">
      <div className={styles.toolbar}>
        <output className={styles.count} htmlFor={filterId} aria-label="Podcasts shown">
          {filteredPodcasts.length}
        </output>
        <input
          id={filterId}
          className={styles.filter}
          type="search"
          placeholder="Filter podcasts..."
          aria-label="Filter podcasts"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
          }}
        />
      </div>

      {podcasts && filteredPodcasts.length === 0 && (
        <p className={styles.empty}>No podcasts found</p>
      )}

      <ul className={styles.grid}>
        {filteredPodcasts.map((podcast) => (
          <li key={podcast.id}>
            <PodcastCard podcast={podcast} />
          </li>
        ))}
      </ul>
    </section>
  );
}
