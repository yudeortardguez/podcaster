/**
 * CSS rules. Colours live only in `src/styles/variables.css`; every other
 * stylesheet must use the design tokens through `var(--…)`.
 *
 * @type {import('stylelint').Config}
 */
export default {
  extends: ['stylelint-config-standard', 'stylelint-config-css-modules'],
  rules: {
    // CSS Modules class names are read from TypeScript, so they use camelCase.
    'selector-class-pattern': [
      '^[a-z][a-zA-Z0-9]*$',
      { message: 'Expected class name "%s" to be camelCase' },
    ],
    'import-notation': 'string',
    // Font family names keep their original casing (Roboto, Arial…).
    'value-keyword-case': ['lower', { ignoreProperties: ['font-family', '/^--font-family/'] }],
    'color-no-hex': [true, { message: 'Use a colour variable from src/styles/variables.css' }],
    'color-named': ['never', { message: 'Use a colour variable from src/styles/variables.css' }],
    'function-disallowed-list': [
      ['rgb', 'rgba', 'hsl', 'hsla', 'hwb', 'lab', 'lch', 'oklab', 'oklch', 'color'],
      { message: 'Use a colour variable from src/styles/variables.css' },
    ],
  },
  overrides: [
    {
      // The single place where raw colour values are allowed.
      files: ['src/styles/variables.css'],
      rules: {
        'color-no-hex': null,
        'color-named': null,
        'function-disallowed-list': null,
      },
    },
  ],
};
