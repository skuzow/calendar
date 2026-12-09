import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { en } from '@/i18n/en';
import { es } from '@/i18n/es';
import { renderPage } from '@/testing/page';
import EnglishPage from '../index.astro';
import SpanishPage from './index.astro';

const pageText = () =>
  [
    document.title,
    document.body.textContent ?? '',
    ...[...document.querySelectorAll('[aria-label], meta[content]')].map(
      (element) =>
        element.getAttribute('aria-label') ??
        element.getAttribute('content') ??
        ''
    )
  ].join('\n');

const languageLink = (name: string) =>
  document.querySelector<HTMLAnchorElement>(`a[aria-label="${name}"]`)!;

const visitAt = (address: string) =>
  window.history.replaceState(null, '', address);

const followedHref = (link: HTMLAnchorElement) => {
  let href = '';
  const stayOnPage = (event: Event) => {
    href = link.getAttribute('href')!;
    event.preventDefault();
  };
  document.addEventListener('click', stayOnPage, { once: true });
  link.click();
  return href;
};

const forgetLanguage = () => {
  document.cookie = 'lang=; Max-Age=0; Path=/';
};

beforeEach(forgetLanguage);
afterEach(() => visitAt('/'));

describe('language', () => {
  it('shows every Spanish string on /es/', async () => {
    visitAt('/es/');
    await renderPage(SpanishPage);

    expect(document.documentElement.lang).toBe('es');
    for (const text of Object.values(es)) expect(pageText()).toContain(text);
  });

  it('shows every English string on /', async () => {
    await renderPage(EnglishPage);

    expect(document.documentElement.lang).toBe('en');
    for (const text of Object.values(en)) expect(pageText()).toContain(text);
    expect(pageText()).not.toContain(es.footer);
  });

  it('marks the language on screen as the current one', async () => {
    visitAt('/es/');
    await renderPage(SpanishPage);

    expect(languageLink('Español').getAttribute('aria-current')).toBe('page');
    expect(languageLink('English').hasAttribute('aria-current')).toBe(false);
  });

  it('links to the other language keeping the Shown Month', async () => {
    visitAt('/es/?month=2027-03');
    await renderPage(SpanishPage);

    expect(languageLink('English').getAttribute('href')).toBe(
      '/?month=2027-03'
    );
    expect(languageLink('Español').getAttribute('href')).toBe(
      '/es/?month=2027-03'
    );
  });

  it('follows the Shown Month to the month on screen when clicked', async () => {
    visitAt('/?month=2027-03');
    await renderPage(EnglishPage);
    visitAt('/?month=2028-11');

    expect(followedHref(languageLink('Español'))).toBe('/es/?month=2028-11');
  });

  it('links to the bare page when no month is in the address', async () => {
    await renderPage(EnglishPage);

    expect(languageLink('Español').getAttribute('href')).toBe('/es/');
  });

  it('remembers the language chosen in the lang cookie', async () => {
    await renderPage(EnglishPage);

    followedHref(languageLink('Español'));
    expect(document.cookie).toContain('lang=es');

    followedHref(languageLink('English'));
    expect(document.cookie).toContain('lang=en');
  });

  it('leaves the Notes untouched when switching language', async () => {
    const notes = JSON.stringify({ '2026-12-09': 'Dentist 10:00' });
    localStorage.setItem('calendar:v1', notes);
    await renderPage(EnglishPage);

    followedHref(languageLink('Español'));
    await renderPage(SpanishPage);

    expect(localStorage.getItem('calendar:v1')).toBe(notes);
  });

  it.todo('shows a Note written on / unchanged on /es/');
});
