import type { Environment } from 'vitest/runtime';
import { builtinEnvironments } from 'vitest/runtime';

const happyDom = builtinEnvironments['happy-dom'];

export default {
  ...happyDom,
  name: 'happy-dom-ssr',
  viteEnvironment: 'ssr'
} satisfies Environment;
