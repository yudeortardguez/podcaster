// @ts-check
import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig(
  {
    ignores: ['dist/', 'coverage/', 'playwright-report/', 'test-results/'],
  },

  js.configs.recommended,

  // Application code: strict, type-aware rules.
  {
    files: ['**/*.{ts,tsx}'],
    extends: [tseslint.configs.strictTypeChecked, tseslint.configs.stylisticTypeChecked],
    languageOptions: {
      globals: globals.browser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
      '@typescript-eslint/no-import-type-side-effects': 'error',
      'no-console': 'error',
      // Storage is only touched by lib/cache, which validates and limits what is stored.
      'no-restricted-globals': [
        'error',
        { name: 'localStorage', message: 'Use the cache from @/lib/cache.' },
        { name: 'sessionStorage', message: 'Use the cache from @/lib/cache.' },
      ],
      'no-restricted-properties': [
        'error',
        { object: 'window', property: 'localStorage', message: 'Use the cache from @/lib/cache.' },
        {
          object: 'window',
          property: 'sessionStorage',
          message: 'Use the cache from @/lib/cache.',
        },
      ],
      // Internal links must use <Link> so navigation never reloads the document.
      'no-restricted-syntax': [
        'error',
        {
          selector:
            'JSXOpeningElement[name.name="a"] > JSXAttribute[name.name="href"][value.value=/^\\//]',
          message: 'Use <Link> from react-router for internal links.',
        },
      ],
    },
  },
  {
    files: ['src/lib/logger/**/*.{ts,tsx}'],
    rules: { 'no-console': 'off' },
  },
  {
    files: ['src/lib/cache/**/*.{ts,tsx}'],
    rules: { 'no-restricted-globals': 'off', 'no-restricted-properties': 'off' },
  },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [reactHooks.configs.flat.recommended],
  },
  {
    files: ['**/*.tsx'],
    extends: [jsxA11y.flatConfigs.recommended],
  },

  // Tooling configuration files run in Node.
  {
    files: ['**/*.{js,mjs,cjs}'],
    languageOptions: { globals: globals.node },
  },

  // Must stay last: turns off rules that conflict with Prettier.
  prettier,
);
