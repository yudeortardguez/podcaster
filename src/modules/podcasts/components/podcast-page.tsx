import type { ReactNode } from 'react';

import type { Podcast } from '../models/podcast';
import { PodcastSidebar } from './podcast-sidebar';

import styles from './podcast-page.module.css';

/** Podcast sidebar on the left and the view content on the right. */
export function PodcastPage({
  podcast,
  children,
}: {
  readonly podcast: Podcast;
  readonly children: ReactNode;
}) {
  return (
    <div className={styles.page}>
      <PodcastSidebar podcast={podcast} />
      <section className={styles.content} aria-label={podcast.title}>
        {children}
      </section>
    </div>
  );
}
