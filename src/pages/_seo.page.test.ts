import { describe, expect, it } from 'vitest';
import { renderPage } from '@/testing/page';
import EnglishPage from './index.astro';
import SpanishPage from './es/index.astro';

const linkHref = (selector: string) =>
  document.querySelector(`link${selector}`)?.getAttribute('href');

const metaContent = (selector: string) =>
  document.querySelector(`meta${selector}`)?.getAttribute('content');

const alternates = () =>
  Object.fromEntries(
    [...document.querySelectorAll('link[rel="alternate"][hreflang]')].map(
      (link) => [link.getAttribute('hreflang'), link.getAttribute('href')]
    )
  );

const pages = [
  {
    locale: 'en',
    page: EnglishPage,
    title: 'Calendar',
    description:
      'A monthly calendar you write in place and share as an image. Your Notes stay in your browser.',
    url: 'https://calendar.skuzow.com/',
    image: 'https://calendar.skuzow.com/og/en.png'
  },
  {
    locale: 'es',
    page: SpanishPage,
    title: 'Calendar',
    description:
      'Un calendario mensual que escribes en el sitio y compartes como imagen. Tus notas se quedan en tu navegador.',
    url: 'https://calendar.skuzow.com/es/',
    image: 'https://calendar.skuzow.com/og/es.png'
  }
];

describe.each(pages)(
  'metadata on the $locale page',
  ({ page, title, description, url, image }) => {
    it('has the title and description of its language', async () => {
      await renderPage(page);

      expect(document.title).toBe(title);
      expect(metaContent('[name="description"]')).toBe(description);
      expect(metaContent('[property="og:title"]')).toBe(title);
      expect(metaContent('[property="og:description"]')).toBe(description);
    });

    it('points to its own canonical URL', async () => {
      await renderPage(page);

      expect(linkHref('[rel="canonical"]')).toBe(url);
      expect(metaContent('[property="og:url"]')).toBe(url);
    });

    it('lists the en, es and x-default alternates', async () => {
      await renderPage(page);

      expect(alternates()).toEqual({
        en: 'https://calendar.skuzow.com/',
        es: 'https://calendar.skuzow.com/es/',
        'x-default': 'https://calendar.skuzow.com/'
      });
    });

    it('shares its own OG image', async () => {
      await renderPage(page);

      expect(metaContent('[property="og:image"]')).toBe(image);
      expect(metaContent('[name="twitter:card"]')).toBe('summary_large_image');
    });

    it('names the ICO, SVG and Apple touch icons in that order', async () => {
      await renderPage(page);

      const iconLinks = [
        ...document.querySelectorAll(
          'link[rel="icon"], link[rel="apple-touch-icon"], link[rel="mask-icon"], link[rel="shortcut icon"]'
        )
      ].map((link) => ({
        rel: link.getAttribute('rel'),
        href: link.getAttribute('href'),
        type: link.getAttribute('type'),
        sizes: link.getAttribute('sizes')
      }));

      expect(iconLinks).toEqual([
        { rel: 'icon', href: '/favicon.ico', type: null, sizes: '32x32' },
        {
          rel: 'icon',
          href: '/favicon.svg',
          type: 'image/svg+xml',
          sizes: null
        },
        {
          rel: 'apple-touch-icon',
          href: '/apple-touch-icon.png',
          type: null,
          sizes: null
        }
      ]);
    });
  }
);
