import { generatePath, Link } from 'react-router';

import type { Podcast } from '../../../models/podcast';
import { routePaths } from '../../../paths';

import styles from './podcast-card.module.css';

export function PodcastCard({ podcast }: { readonly podcast: Podcast }) {
  return (
    <Link className={styles.card} to={generatePath(routePaths.podcast, { podcastId: podcast.id })}>
      <img
        className={styles.image}
        src={podcast.imageUrl}
        alt=""
        width={170}
        height={170}
        loading="lazy"
        decoding="async"
      />
      <span className={styles.title}>{podcast.title}</span>
      <span className={styles.author}>Author: {podcast.author}</span>
    </Link>
  );
}
