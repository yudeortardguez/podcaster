import { http, HttpResponse, type RequestHandler } from 'msw';

import podcastLookup from './fixtures/podcast-lookup.json';
import topPodcasts from './fixtures/top-podcasts.json';

/** Trimmed real responses from the iTunes API, shared by tests and the mock mode. */
export const handlers: RequestHandler[] = [
  http.get('https://itunes.apple.com/us/rss/toppodcasts/limit=100/genre=1310/json', () =>
    HttpResponse.json(topPodcasts),
  ),
  // Same podcast (NPR Music) for any id.
  http.get('https://itunes.apple.com/lookup', () => HttpResponse.json(podcastLookup)),
];
