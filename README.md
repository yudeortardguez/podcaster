# Podcaster

Single page application to browse and listen to the top 100 music podcasts from Apple.

> **Status:** work in progress. The project is built in phases; each phase ends with a tagged release. See the [milestones](https://github.com/yudeortardguez/podcaster/milestones) for the plan.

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

Then open <http://localhost:3000>. Client-side routes (for example `/podcast/123`) work on reload thanks to the history API fallback.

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
- **Webpack 5** with SWC for development and production builds
- **CSS Modules** written from scratch, no component libraries
- **Jest**, **Testing Library** and **MSW** for tests
- **ESLint**, **Stylelint**, **Prettier** and **dependency-cruiser** for code quality and architecture rules
- **GitHub Actions** for continuous integration and **Vercel** for deployment

## Workflow

- Every change goes through a pull request that must pass CI before it is merged into `main`.
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/) (checked by commitlint on every commit).
- Staged files are linted and formatted before each commit.
