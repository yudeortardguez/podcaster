/**
 * Architecture rules: who may import whom.
 * Run with `npm run arch`. Every rule is an error, so a violation fails CI.
 *
 * @type {import('dependency-cruiser').IConfiguration}
 */
module.exports = {
  forbidden: [
    {
      name: 'no-circular',
      comment: 'Circular dependencies make modules impossible to reason about in isolation.',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
    {
      name: 'not-to-unresolvable',
      comment: 'Every import must resolve to an existing file or package.',
      severity: 'error',
      from: {},
      to: { couldNotResolve: true },
    },
    {
      name: 'not-to-dev-dep',
      comment:
        'Application code must not import devDependencies (test or build tools), or they end up in the bundle.',
      severity: 'error',
      from: { path: '^src/', pathNot: '\\.test\\.tsx?$' },
      to: {
        dependencyTypes: ['npm-dev'],
        dependencyTypesNot: ['type-only'],
        pathNot: 'node_modules/@types/',
      },
    },
    {
      name: 'ui-is-presentational',
      comment:
        'The ui kit is purely visual: it knows nothing about features, the API, the shell or config.',
      severity: 'error',
      from: { path: '^src/ui/' },
      to: { path: '^src/(app|modules|api|lib)/|^src/config\\.ts$' },
    },
    {
      name: 'lib-is-standalone',
      comment: 'lib/ holds project-agnostic services: they receive configuration as parameters.',
      severity: 'error',
      from: { path: '^src/lib/' },
      to: { path: '^src/(app|modules|ui|api)/|^src/config\\.ts$' },
    },
    {
      name: 'http-is-standalone',
      comment: 'The HTTP client only depends on lib/ and receives configuration as parameters.',
      severity: 'error',
      from: { path: '^src/api/' },
      to: { path: '^src/(app|modules|ui)/|^src/config\\.ts$' },
    },
    {
      name: 'modules-not-to-shell',
      comment: 'Features never depend on the application shell.',
      severity: 'error',
      from: { path: '^src/modules/' },
      to: { path: '^src/app/' },
    },
    {
      name: 'views-not-to-data-layer',
      comment:
        'Views get data through hooks and only see models, never the API, the store or HTTP.',
      severity: 'error',
      from: { path: '^src/modules/[^/]+/(views|components)/' },
      to: { path: '^src/modules/[^/]+/(api|state)/|^src/api/' },
    },
    {
      name: 'enter-folders-through-index',
      comment: 'From outside a folder, only its public index.ts may be imported.',
      severity: 'error',
      from: { path: '^src/((lib|api|ui|modules)/[^/]+)/', pathNot: '\\.test\\.tsx?$' },
      to: {
        path: '^src/(lib|api|ui|modules)/[^/]+/.+',
        pathNot: ['^src/$1/', '^src/(lib|api|ui|modules)/[^/]+/index\\.ts$'],
      },
    },
    {
      name: 'shell-enters-folders-through-index',
      comment: 'The shell and the entry point also use the public index.ts of each folder.',
      severity: 'error',
      from: { path: '^src/(app/|main\\.tsx$|config\\.ts$)', pathNot: '\\.test\\.tsx?$' },
      to: {
        path: '^src/(lib|api|ui|modules)/[^/]+/.+',
        pathNot: '^src/(lib|api|ui|modules)/[^/]+/index\\.ts$',
      },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.json' },
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default', 'types'],
      extensions: ['.ts', '.tsx', '.js', '.mjs', '.cjs', '.json'],
    },
    exclude: { path: '\\.d\\.ts$' },
    reporterOptions: {
      dot: { collapsePattern: 'node_modules/(@[^/]+/[^/]+|[^/]+)' },
    },
  },
};
