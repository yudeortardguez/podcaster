/** @type {import('jest').Config} */
const config = {
  // jsdom with the Fetch API globals (Request, Response, TextEncoder…) that MSW needs.
  testEnvironment: 'jest-fixed-jsdom',
  roots: ['<rootDir>/src', '<rootDir>/tests'],
  setupFilesAfterEnv: ['<rootDir>/tests/setup/jest.setup.ts'],
  transform: {
    '^.+\\.(t|j)sx?$|^.+\\.mjs$': [
      '@swc/jest',
      {
        jsc: {
          target: 'es2022',
          parser: { syntax: 'typescript', tsx: true },
          transform: {
            react: { runtime: 'automatic' },
            // React Router checks `import.meta.hot`, which does not exist in CommonJS.
            optimizer: { globals: { vars: { 'import.meta.hot': 'undefined' } } },
          },
        },
      },
    ],
  },
  // React Router and some MSW dependencies are ESM-only: transform those (and any `.mjs`),
  // skip the rest of node_modules.
  transformIgnorePatterns: [
    '/node_modules/(?!(react-router|@remix-run/route-pattern|cookie-es|until-async|rettime|@open-draft/deferred-promise)/).+\\.c?js$',
  ],
  moduleNameMapper: {
    '\\.module\\.css$': 'identity-obj-proxy',
    '\\.css$': '<rootDir>/tests/setup/style-stub.ts',
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@mocks/(.*)$': '<rootDir>/mocks/$1',
  },
  restoreMocks: true,
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/main.tsx', '!src/**/*.d.ts'],
  coverageDirectory: 'coverage',
  // CI fails if coverage drops below this.
  coverageThreshold: { global: { statements: 80, branches: 80, functions: 80, lines: 80 } },
};

export default config;
