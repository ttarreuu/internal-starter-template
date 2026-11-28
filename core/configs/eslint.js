// Shared ESLint flat config. Starters spread `default` and add framework plugins,
// or (for frameworks whose preset already includes typescript-eslint, e.g. Next.js)
// use `ignores` + `rules` only.
import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export const ignores = {
  ignores: [
    '**/node_modules/**',
    '**/dist/**',
    '**/coverage/**',
    '**/.next/**',
    '**/.astro/**',
    '**/.tmp/**',
    '**/vendor/**',
    '**/src/generated/**',
    '**/next-env.d.ts',
  ],
};

export const rules = {
  rules: {
    '@typescript-eslint/no-unused-vars': [
      'error',
      { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
    ],
    '@typescript-eslint/consistent-type-imports': 'error',
    'no-console': ['warn', { allow: ['info', 'warn', 'error'] }],
    eqeqeq: ['error', 'smart'],
  },
};

export default [
  ignores,
  js.configs.recommended,
  ...tseslint.configs.recommended,
  { languageOptions: { globals: { ...globals.node, ...globals.browser } } },
  rules,
];
