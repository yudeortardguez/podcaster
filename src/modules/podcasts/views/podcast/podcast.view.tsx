import { useParams } from 'react-router';

export function PodcastView() {
  const { podcastId } = useParams<'podcastId'>();

  return (
    <section aria-labelledby="podcast-title">
      <h2 id="podcast-title">Podcast {podcastId}</h2>
    </section>
  );
}
