import { generatePath, Link, useParams } from 'react-router';

import { formatDate, formatDuration } from '@/lib/format';

import { PodcastPage } from '../../components/podcast-page';
import { usePodcastDetail } from '../../hooks';
import { routePaths } from '../../paths';

import styles from './podcast.module.css';

export function PodcastView() {
  const { podcastId = '' } = useParams<'podcastId'>();
  const podcast = usePodcastDetail(podcastId);

  if (!podcast) {
    return null;
  }

  return (
    <PodcastPage podcast={podcast}>
      <h2 className={styles.count}>Episodes: {podcast.episodeCount}</h2>

      <div className={styles.card}>
        <table className={styles.table} aria-label="Episodes">
          <thead>
            <tr>
              <th scope="col">Title</th>
              <th scope="col">Date</th>
              <th scope="col">Duration</th>
            </tr>
          </thead>
          <tbody>
            {podcast.episodes.map((episode) => (
              <tr key={episode.id}>
                <td>
                  <Link
                    className={styles.link}
                    to={generatePath(routePaths.episode, { podcastId, episodeId: episode.id })}
                  >
                    {episode.title}
                  </Link>
                </td>
                <td>
                  <time dateTime={episode.publishedAt}>{formatDate(episode.publishedAt)}</time>
                </td>
                <td>{episode.durationMs === null ? '-' : formatDuration(episode.durationMs)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PodcastPage>
  );
}
