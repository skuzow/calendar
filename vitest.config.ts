import { getViteConfig } from 'astro/config';
import { configDefaults } from 'vitest/config';

export default getViteConfig({
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          environment: 'node',
          include: ['src/**/*.test.ts', '*.test.ts'],
          exclude: [...configDefaults.exclude, 'src/**/*.page.test.ts']
        }
      },
      {
        extends: true,
        test: {
          name: 'page',
          environment: './src/testing/happy-dom-ssr.ts',
          include: ['src/**/*.page.test.ts']
        }
      }
    ]
  }
});
