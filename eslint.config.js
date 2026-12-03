import js from '@eslint/js';

// This directory sits under $HOME, which is also an unrelated project's
// repo root with its own eslint.config.js (a browser-only React/Vite
// config). Without a config file here, ESLint's flat-config resolution
// walks up and silently applies that one instead — it was: flagging every
// Node global (process, Buffer) as undefined, and applying React-only
// rules to a plain Express/ESM backend. This file stops that search here.
export default [
  {
    ignores: ['node_modules/**'],
  },
  {
    files: ['**/*.js'],
    ...js.configs.recommended,
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        process: 'readonly',
        console: 'readonly',
        Buffer: 'readonly',
        __dirname: 'readonly',
        __filename: 'readonly',
        module: 'readonly',
        require: 'readonly',
        exports: 'writable',
        global: 'readonly',
        URL: 'readonly',
        fetch: 'readonly',
      },
    },
    rules: {
      ...js.configs.recommended.rules,
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
];
