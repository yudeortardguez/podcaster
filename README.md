# Podcaster

[![CI](https://github.com/yudeortardguez/podcaster/actions/workflows/ci.yml/badge.svg)](https://github.com/yudeortardguez/podcaster/actions/workflows/ci.yml)

Single page application to browse and listen to the top 100 music podcasts from Apple.

**Live demo:** <https://podcaster-sable.vercel.app>

## Requirements

- [Node.js](https://nodejs.org/) 24 LTS (an `.nvmrc` file is included: run `nvm use`)
- npm 11 or later

## Getting started

```bash
npm ci
```

### Development mode

Serves the app with **unminified, readable assets**, source maps and hot reload:

```bash
npm start
```

Then open <http://localhost:3000>. Client-side routes (for example `/podcast/123`) also work on reload.

### Production mode

Builds **concatenated and minified** assets with content hashes into `dist/`, then serves them locally:

```bash
npm run build
npm run preview
```

Then open <http://localhost:4173>.

## Scripts

| Script                  | Description                                                                      |
| ----------------------- | -------------------------------------------------------------------------------- |
| `npm start`             | Development server with unminified assets                                        |
| `npm run build`         | Production build (concatenated and minified) into `dist/`                        |
| `npm run build:dev`     | Development build (unminified) into `dist/`                                      |
| `npm run preview`       | Serves `dist/` with a single page application fallback                           |
| `npm run typecheck`     | TypeScript type check                                                            |
| `npm run lint`          | ESLint with zero warnings allowed                                                |
| `npm run lint:css`      | Stylelint: colours only through the variables in `src/styles/variables.css`      |
| `npm run format`        | Formats every file with Prettier                                                 |
| `npm run format:check`  | Checks formatting without writing                                                |
| `npm run arch`          | Checks the architecture rules (who may import whom) with dependency-cruiser      |
| `npm test`              | Unit and integration tests                                                       |
| `npm run test:coverage` | Tests with a coverage report                                                     |
| `npm run verify`        | Runs every check above (not the servers) plus the production build; CI runs this |

## Tech stack

- **React 19** and **TypeScript** in strict mode
- **React Router** (data router) with clean URLs and lazy-loaded views
- **Zod** to validate the data that comes from Apple and from `localStorage`
- **DOMPurify** to sanitize the HTML of episode descriptions
- **Webpack 5** with SWC, separate development and production configurations
- **CSS Modules** and CSS variables, written from scratch: no UI or component libraries
- **Jest**, **Testing Library** and **MSW** for tests
- **ESLint**, **Stylelint**, **Prettier** and **dependency-cruiser** for code quality and architecture rules
- **GitHub Actions** for CI and **Vercel** for deployment

## Requirements checklist

Every requirement of the challenge, where it is implemented and the test that covers it.

| Requirement                                                      | Implementation                                                      | Test                                         |
| ---------------------------------------------------------------- | ------------------------------------------------------------------- | -------------------------------------------- |
| Top 100 podcasts on `/`                                          | `views/home`, `getTopPodcasts`                                      | `home.view.test.tsx`                         |
| Top 100 stored in the client, requested again after a day        | `lib/cache`, `getTopPodcasts`                                       | `podcasts.api.test.ts`, `cache.test.ts`      |
| Instant filter by title and author                               | `usePodcastFilter`                                                  | `use-podcast-filter.test.ts`, home view      |
| Click on a podcast opens its detail                              | `PodcastCard`                                                       | `home.view.test.tsx`                         |
| `/podcast/:id`: sidebar with image, title, author, description   | `PodcastSidebar`                                                    | `podcast.view.test.tsx`                      |
| Episode count and list with title, date and duration             | `views/podcast`, `lib/format`                                       | `podcast.view.test.tsx`, `format.test.ts`    |
| Podcast detail stored in the client for a day                    | `getPodcastDetail`                                                  | `podcasts.api.test.ts`                       |
| Click on an episode title opens the episode                      | `views/podcast`                                                     | `podcast.view.test.tsx`                      |
| `/podcast/:id/episode/:id`: same sidebar, linking to the podcast | `PodcastPage`, `PodcastSidebar`                                     | `episode.view.test.tsx`                      |
| Episode title, description with HTML interpreted, HTML5 audio    | `views/episode`, `lib/html`                                         | `episode.view.test.tsx`, `safe-html.test.ts` |
| Header title links to the main view                              | `app/layout/header.tsx`                                             | `app.test.tsx`                               |
| Navigation indicator at the top right                            | `lib/loading`, `app/layout`                                         | `app.test.tsx`, `loading.test.tsx`           |
| Single page application, clean URLs without `#`                  | React Router with the history API; internal links always use `Link` | `app.test.tsx`                               |
| Development and production modes                                 | `webpack/webpack.dev.mjs`, `webpack/webpack.prod.mjs`               | CI builds production on every PR             |
| Errors only in the browser console, with message and stack       | `lib/logger`, `RouteErrorScreen`                                    | view tests, `app.test.tsx`                   |

## Architecture

```
src/
├─ main.tsx          entry point: creates the router and renders the app
├─ config.ts         API URL, timeouts, retries and cache settings
├─ app/              application shell: router, layout with header, error screens
├─ modules/
│  └─ podcasts/      the feature: everything about podcasts lives here
│     ├─ api/        Apple URLs, response schemas and mappers to the app model
│     ├─ models/     the app model (Podcast, Episode, PodcastDetail)
│     ├─ state/      Context store shared by the three views
│     ├─ hooks/      what the views use: useTopPodcasts, usePodcastDetail, usePodcastFilter
│     ├─ components/ sidebar and page layout shared by the podcast and episode views
│     ├─ views/      home, podcast and episode views
│     └─ routes.ts   the feature routes, each view in its own chunk
├─ api/http/         HTTP client: timeout, cancellation and retries
├─ lib/              project-agnostic tools: cache, loading, logger, format, html
├─ ui/               presentational components (spinner)
└─ styles/           CSS variables (design tokens) and a minimal reset
```

The data goes one way:

```
Apple API → api/ (validate + map) → state/ (Context) → hooks/ → views/
                    ↕
               lib/cache (localStorage)
```

- **Views only render.** They get data from hooks and never see the API, the store or Apple's field names.
- **`api/` is the boundary with Apple.** It validates each response with Zod, maps it to the app model and caches it. If Apple changes its format, only the schema and the mapper change.
- **`lib/` and `ui/` know nothing about podcasts**, so they could move to another project as they are.
- **The feature brings its own routes and state.** The shell only mounts them. A new feature would be a new folder under `modules/`.

These rules are not just a convention: `npm run arch` (dependency-cruiser) fails the build if, for example, a view imports the API, `lib/` imports a feature or a folder is imported other than through its `index.ts`.

## Decisions

### State: Context API

A single `useState` in a provider holds the top podcasts and a map of podcast details by id. The value and the setter live in two contexts, so components that only save data do not re-render. The provider is a layout route around the three views: the data survives navigation, so going from a podcast to one of its episodes needs no request at all. No state library was needed for this size.

### Cache

The challenge asks to request the data again only after a day. The cache (`lib/cache`) is a small layer over `localStorage`:

- Each value is stored as `{ savedAt, data }` and expires after 24 hours.
- **Two caches:** the top 100 (one entry) and the podcast details (one entry per podcast, so each one expires on its own). The details cache keeps at most 50 podcasts and removes the oldest ones, so `localStorage` never fills up.
- **What is stored is the app model, already mapped**, not Apple's response: it needs no mapping when read and is much smaller (about 60 KB for the top 100, against 190 KB from Apple).
- **Data read from the cache is validated again** with the same Zod schema. Corrupted or outdated data is discarded and requested again.
- **Keys are versioned** (`podcaster:v1:…`). If the model changes, bumping the version ignores the old data.
- **It never breaks the app:** if `localStorage` is full or blocked, the data is simply not saved.
- On top of it, the Context store keeps the data in memory while navigating, so the cache is only read once per session.

`localStorage` is enough here: the data is small (60 KB for the top 100 and about 25 KB per podcast, so 50 podcasts stay far below the 5 MB limit) and a synchronous key → JSON API is all it takes. IndexedDB would make sense for large volumes, binary data such as audio for offline listening, or queries by index.

**Possible improvements:** show cached data and refresh it in the background (stale-while-revalidate), share one request when two views ask for the same data at the same time, or a service worker to work offline.

### Validation with Zod

TypeScript only checks the code at compile time; the data from Apple and from `localStorage` arrives at run time. Both are validated with Zod at the boundary, and the types come from the schemas (`z.infer`), so they are written only once. If Apple sends something unexpected, the error says exactly which field is wrong.

### HTTP client

One client for every request, with a timeout, cancellation and retries using the native `AbortSignal.timeout` and `AbortSignal.any`. Only temporary errors are retried (no network, timeout, 5xx and 429), with exponential backoff; a cancelled request is never retried. The hooks cancel their request when the view is left before the response arrives.

The Apple endpoints send CORS headers, so no proxy such as allorigins is needed.

### Navigation indicator

The indicator is a counter of pending tasks, not a boolean, so two overlapping loads do not hide it too early. It is on while the router loads the code of a view and while a view loads its data. When everything is already loaded (going back, or to a podcast already visited) the navigation is instant and the indicator does not appear: it reflects real loading and never fakes a wait.

### HTML in episode descriptions

The challenge asks to render it interpreted, not escaped. Rendering external HTML as it comes would let a podcast inject scripts into the page (XSS), so it is sanitized with DOMPurify first. DOMPurify is only loaded with the episode view.

### Styles and accessibility

- CSS Modules for each component and CSS variables for every colour, size and space; Stylelint rejects colours outside `variables.css`.
- Semantic HTML: a real `<table>` for episodes, `<aside>` for the sidebar, `<output>` for the podcast count and a live region for the indicator. No axe violations on the three views.
- Images have `width` and `height` to avoid layout shifts, and the 100 images of the main view are lazy-loaded.
- The challenge only targets desktop Chrome, but the layout also works on small screens.

### Security headers

`vercel.json` adds a Content Security Policy: scripts and styles only from the app itself, data only from Apple, no plugins and no framing. Together with DOMPurify, a script injected in an episode description could not run. It also sets `nosniff`, `Referrer-Policy` and `Permissions-Policy`, and caches the hashed JS and CSS files for a year.

### Not done on purpose

- **SSR:** the challenge asks for a single page application, and the data changes once a day at most. SSR would add a server without a real benefit here.
- **Errors shown to the user:** the challenge asks for errors only in the console. They are logged with their message and stack; unexpected render errors also show a simple error screen.

## Testing

The tests check behaviour the way a user sees it: views are rendered with the real router, store, hooks and cache, and only the network is replaced by [MSW](https://mswjs.io/) with real Apple responses trimmed down (`mocks/fixtures`). Elements are found by their role and accessible name, so the tests do not depend on CSS and also guard accessibility.

```tsx
it('filters by title or author as the user types', async () => {
  renderHome();
  await screen.findByRole('link', { name: /NPR Music/ });

  await userEvent.type(screen.getByRole('searchbox', { name: 'Filter podcasts' }), 'npr');

  expect(cards()).toHaveLength(1);
  expect(count()).toHaveTextContent('1');
});
```

The one-day cache is tested with fake timers:

```ts
it('asks the API only once a day', async () => {
  jest.useFakeTimers({ doNotFake: ['queueMicrotask', 'nextTick', 'setImmediate'] });
  const calls = countRequests();

  await getTopPodcasts(signal);
  await getTopPodcasts(signal);
  expect(calls.count).toBe(1);

  jest.advanceTimersByTime(24 * 60 * 60 * 1000);
  await getTopPodcasts(signal);
  expect(calls.count).toBe(2);
});
```

MSW fails any test that makes a request without a handler, so no test depends on Apple being up.

CI also fails if coverage drops below 80 % (it is around 97 %) or if the code loaded on start-up grows past its size budget (about 100 KB gzipped today).

**Next steps:** end-to-end tests with Playwright against the production build (reload on a deep URL, the cache with the real clock), and a scheduled test against the real Apple API to detect format changes.

## Workflow

- Development in phases, each one with its issue, milestone, pull request and tagged release (`v0.1.0` to `v1.0.0`).
- Every change goes through a pull request that must pass CI before it is merged into `main`.
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/), checked by commitlint.
- Staged files are linted and formatted before each commit.
- Each pull request gets a preview deployment on Vercel; `main` is deployed to production.
