import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderPage } from '@/testing/page';
import NotFoundPage from './404.astro';

const noClientScript = async () => undefined;

const notFoundPageScript = () => import('@/scripts/not-found-page');

beforeEach(() => {
  document.cookie = 'lang=; Max-Age=0; Path=/';
});

afterEach(() => {
  vi.restoreAllMocks();
  window.history.replaceState(null, '', '/');
});

const visit = (pathname: string) =>
  window.history.replaceState(null, '', pathname);

const browserPrefers = (...languages: string[]) =>
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(languages);

const shownLanguages = () =>
  [...document.querySelectorAll<HTMLElement>('main [lang]')]
    .filter((section) => !section.hidden)
    .map((section) => section.lang);

const follow = (link: HTMLAnchorElement) => {
  document.addEventListener('click', (event) => event.preventDefault(), {
    once: true
  });
  link.click();
};

const section = (lang: string) =>
  document.querySelector<HTMLElement>(`main [lang="${lang}"]`)!;

const backLink = (lang: string) =>
  section(lang).querySelector<HTMLAnchorElement>('a[href]')!;

describe('unknown address', () => {
  it('says the page was not found in English and Spanish', async () => {
    await renderPage(NotFoundPage, noClientScript);

    expect(document.title).toBe(
      'Page not found · Página no encontrada · Calendar'
    );
    expect(section('en').querySelector('h1')?.textContent?.trim()).toBe(
      'Page not found'
    );
    expect(section('es').textContent).toContain('Página no encontrada');
  });

  it('links back to the calendar in each language', async () => {
    await renderPage(NotFoundPage, noClientScript);

    expect(backLink('en').textContent?.trim()).toBe('Back to the calendar');
    expect(backLink('en').getAttribute('href')).toBe('/');
    expect(backLink('es').textContent?.trim()).toBe('Volver al calendario');
    expect(backLink('es').getAttribute('href')).toBe('/es/');
  });

  it('keeps search engines from indexing it', async () => {
    await renderPage(NotFoundPage, noClientScript);

    expect(
      document.querySelector('meta[name="robots"]')?.getAttribute('content')
    ).toBe('noindex');
    expect(document.querySelector('link[rel="canonical"]')).toBeNull();
  });

  it('remembers the language of the link followed back', async () => {
    await renderPage(NotFoundPage, notFoundPageScript);

    follow(backLink('es'));
    expect(document.cookie).toContain('lang=es');
    expect(backLink('es').getAttribute('href')).toBe('/es/');

    follow(backLink('en'));
    expect(document.cookie).toContain('lang=en');
    expect(backLink('en').getAttribute('href')).toBe('/');
  });
});

describe('unknown address with scripts on', () => {
  it('shows only English on an address outside /es/', async () => {
    visit('/nope');
    browserPrefers('en-US');

    await renderPage(NotFoundPage, notFoundPageScript);

    expect(shownLanguages()).toEqual(['en']);
    expect(document.documentElement.lang).toBe('en');
    expect(document.title).toBe('Page not found · Calendar');
  });

  it('shows only Spanish, under a top heading, on an address in /es/', async () => {
    visit('/es/nope');
    browserPrefers('en-US');

    await renderPage(NotFoundPage, notFoundPageScript);

    expect(shownLanguages()).toEqual(['es']);
    expect(document.documentElement.lang).toBe('es');
    expect(document.title).toBe('Página no encontrada · Calendar');
    expect(section('es').querySelector('h1')?.textContent?.trim()).toBe(
      'Página no encontrada'
    );
    expect(document.querySelector('header a')?.getAttribute('href')).toBe(
      '/es/'
    );
  });

  it('prefers the address over a remembered language', async () => {
    visit('/es/nope');
    document.cookie = 'lang=en; Path=/';

    await renderPage(NotFoundPage, notFoundPageScript);

    expect(shownLanguages()).toEqual(['es']);
  });

  it('shows the remembered language outside /es/', async () => {
    visit('/nope');
    browserPrefers('en-US');
    document.cookie = 'lang=es; Path=/';

    await renderPage(NotFoundPage, notFoundPageScript);

    expect(shownLanguages()).toEqual(['es']);
  });

  it('shows the remembered language on an address in /en/', async () => {
    visit('/en/nope');
    browserPrefers('en-US');
    document.cookie = 'lang=es; Path=/';

    await renderPage(NotFoundPage, notFoundPageScript);

    expect(shownLanguages()).toEqual(['es']);
  });

  it('falls back to a Spanish browser on an address in /en/', async () => {
    visit('/en/nope');
    browserPrefers('es-MX', 'en');

    await renderPage(NotFoundPage, notFoundPageScript);

    expect(shownLanguages()).toEqual(['es']);
  });

  it('falls back to a browser whose first language is Spanish', async () => {
    visit('/nope');
    browserPrefers('es-MX', 'en');

    await renderPage(NotFoundPage, notFoundPageScript);

    expect(shownLanguages()).toEqual(['es']);
  });

  it('reads an upper-case /ES/ address as Spanish', async () => {
    visit('/ES/nope');
    browserPrefers('en-US');

    await renderPage(NotFoundPage, notFoundPageScript);

    expect(shownLanguages()).toEqual(['es']);
  });

  it.each([['/espresso'], ['/fr/nope']])(
    'shows English on %s with an English browser',
    async (pathname) => {
      visit(pathname);
      browserPrefers('en-GB', 'es');

      await renderPage(NotFoundPage, notFoundPageScript);

      expect(shownLanguages()).toEqual(['en']);
    }
  );
});
