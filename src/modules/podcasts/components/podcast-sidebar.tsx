import { generatePath, Link } from 'react-router';

import type { Podcast } from '../models/podcast';
import { routePaths } from '../paths';

import styles from './podcast-sidebar.module.css';

export function PodcastSidebar({ podcast }: { readonly podcast: Podcast }) {
  const podcastPath = generatePath(routePaths.podcast, { podcastId: podcast.id });

  return (
    <aside className={styles.sidebar} aria-label="Podcast">
      {/* Same link as the title: hidden from the keyboard and screen readers. */}
      <Link className={styles.imageLink} to={podcastPath} tabIndex={-1} aria-hidden="true">
        <img className={styles.image} src={podcast.imageUrl} alt="" width={600} height={600} />
      </Link>
      <div className={styles.section}>
        <Link className={styles.title} to={podcastPath}>
          {podcast.title}
        </Link>
        <Link className={styles.author} to={podcastPath}>
          by {podcast.author}
        </Link>
      </div>
      {podcast.description && (
        <div className={styles.section}>
          <h3 className={styles.label}>Description:</h3>
          <p className={styles.description}>{podcast.description}</p>
        </div>
      )}
    </aside>
  );
}
