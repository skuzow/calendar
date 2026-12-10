import { beforeEach, describe, expect, it } from 'vitest';
import { renderPage } from '@/testing/page';
import NotFoundPage from './404.astro';

const noClientScript = async () => undefined;

const notFoundPageScript = () => import('@/scripts/not-found-page');

beforeEach(() => {
  document.cookie = 'lang=; Max-Age=0; Path=/';
});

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
