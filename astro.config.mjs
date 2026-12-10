import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://calendar.skuzow.com',
  output: 'static',
  i18n: {
    locales: ['en', 'es'],
    defaultLocale: 'en',
    routing: { prefixDefaultLocale: false }
  },
  build: {
    inlineStylesheets: 'never'
  },
  vite: {
    build: { assetsInlineLimit: 0 },
    plugins: [tailwindcss()]
  }
});
