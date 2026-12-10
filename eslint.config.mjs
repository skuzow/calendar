import js from '@eslint/js';
import eslintConfigPrettier from 'eslint-config-prettier/flat';
import astro from 'eslint-plugin-astro';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import { defineConfig } from 'eslint/config';
import { commentRules, comments } from './eslint/comments.mjs';

const scriptFiles = ['**/*.{js,mjs,cjs,ts,mts,cts,astro}'];

const onScripts = (configs) =>
  configs.map((config) => ({ files: scriptFiles, ...config }));

export default defineConfig(
  { ignores: ['dist/', '.astro/', 'node_modules/', 'pnpm-lock.yaml'] },
  ...onScripts([
    js.configs.recommended,
    ...tseslint.configs.recommended,
    ...astro.configs.recommended
  ]),
  {
    files: scriptFiles,
    languageOptions: { globals: { ...globals.browser, ...globals.node } }
  },
  eslintConfigPrettier,
  {
    name: 'calendar/plugin',
    plugins: { calendar: { rules: commentRules } }
  },
  ...comments
);
