import { useParams } from 'react-router';

import { toSafeHtml } from '@/lib/html';

import { PodcastPage } from '../../components/podcast-page';
import { usePodcastDetail } from '../../hooks';

import styles from './episode.module.css';

export function EpisodeView() {
  const { podcastId = '', episodeId } = useParams<'podcastId' | 'episodeId'>();
  const podcast = usePodcastDetail(podcastId);

  if (!podcast) {
    return null;
  }

  const episode = podcast.episodes.find(({ id }) => id === episodeId);
  if (!episode) {
    // Shown by the route error screen, which also logs it.
    throw new Error(`Episode ${String(episodeId)} not found in podcast ${podcastId}`);
  }

  return (
    <PodcastPage podcast={podcast}>
      <article className={styles.episode} aria-labelledby="episode-title">
        <h2 id="episode-title" className={styles.title}>
          {episode.title}
        </h2>
        {/* Some descriptions contain HTML: it is sanitized before being rendered. */}
        <div
          className={styles.description}
          dangerouslySetInnerHTML={{ __html: toSafeHtml(episode.description) }}
        />
        {/* eslint-disable-next-line jsx-a11y/media-has-caption -- Apple gives no captions for episodes */}
        <audio className={styles.audio} src={episode.audioUrl} controls preload="metadata">
          Your browser cannot play this episode.
        </audio>
      </article>
    </PodcastPage>
  );
}
