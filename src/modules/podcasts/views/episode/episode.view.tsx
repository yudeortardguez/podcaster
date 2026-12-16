import { useParams } from 'react-router';

export function EpisodeView() {
  const { episodeId } = useParams<'episodeId'>();

  return (
    <section aria-labelledby="episode-title">
      <h2 id="episode-title">Episode {episodeId}</h2>
    </section>
  );
}
