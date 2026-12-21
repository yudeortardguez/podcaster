import { http, HttpResponse, type RequestHandler } from 'msw';

import topPodcasts from './fixtures/top-podcasts.json';

/** Trimmed real responses from the iTunes API, shared by tests and the mock mode. */
export const handlers: RequestHandler[] = [
  http.get('https://itunes.apple.com/us/rss/toppodcasts/limit=100/genre=1310/json', () =>
    HttpResponse.json(topPodcasts),
  ),
];
