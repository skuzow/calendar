import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { en, type Dictionary } from '@/i18n/en';
import { es } from '@/i18n/es';
import { dayField, metaLine, startOn, typeInto } from '@/testing/days';
import { footerStamp, renderPage } from '@/testing/page';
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

const shownAfterAnAction: (keyof Dictionary)[] = [
  'imageDownloaded',
  'imageCopied',
  'imageShared',
  'imageFailed',
  'shareFailed',
  'copyFailed'
];

const shownOnTheNotFoundPage: (keyof Dictionary)[] = [
  'pageNotFound',
  'noPageHere',
  'backToCalendar'
];

const visibleStrings = (dictionary: Dictionary) =>
  Object.entries(dictionary)
    .filter(
      ([key]) =>
        ![...shownAfterAnAction, ...shownOnTheNotFoundPage].includes(
          key as keyof Dictionary
        )
    )
    .map(([, value]) => value)
    .filter((value): value is string => typeof value === 'string');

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

beforeEach(() => {
  forgetLanguage();
  localStorage.clear();
});
afterEach(() => visitAt('/'));

describe('language', () => {
  it('shows every Spanish string on /es/', async () => {
    visitAt('/es/');
    await renderPage(SpanishPage);

    expect(document.documentElement.lang).toBe('es');
    for (const text of visibleStrings(es)) expect(pageText()).toContain(text);
  });

  it('shows every English string on /', async () => {
    await renderPage(EnglishPage);

    expect(document.documentElement.lang).toBe('en');
    for (const text of visibleStrings(en)) expect(pageText()).toContain(text);
    expect(pageText()).not.toContain(es.storedInBrowser);
  });

  it('stamps the footer in Spanish on /es/', async () => {
    visitAt('/es/');
    await renderPage(SpanishPage);

    expect(footerStamp()).toBe('Se guarda en este navegador');
  });

  it('marks the language on screen as the current one', async () => {
    visitAt('/es/');
    await renderPage(SpanishPage);

    expect(languageLink('Español').getAttribute('aria-current')).toBe('page');
    expect(languageLink('English').hasAttribute('aria-current')).toBe(false);
  });

  it('labels the notifications region in Spanish on /es/', async () => {
    visitAt('/es/');
    await renderPage(SpanishPage);

    expect(
      document
        .querySelector('[data-sw-toast-viewport]')
        ?.getAttribute('aria-label')
    ).toBe('Notificaciones');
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

  it('points at the month on screen before a context menu opens', async () => {
    visitAt('/?month=2027-03');
    await renderPage(EnglishPage);
    visitAt('/?month=2028-11');

    languageLink('Español').dispatchEvent(
      new MouseEvent('contextmenu', { bubbles: true })
    );

    expect(languageLink('Español').getAttribute('href')).toBe(
      '/es/?month=2028-11'
    );
    expect(document.cookie).not.toContain('lang=');
  });

  it('points at the month on screen as soon as the month changes', async () => {
    visitAt('/?month=2027-03');
    await renderPage(EnglishPage);

    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })
    );

    expect(languageLink('Español').getAttribute('href')).toBe(
      '/es/?month=2027-04'
    );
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

  it('shows a Note written on / unchanged on /es/', async () => {
    startOn(new Date(2026, 11, 9, 10, 0));
    await renderPage(EnglishPage);

    typeInto(dayField('Note for Wednesday, december 9, 2026'), 'Dentist 10:00');
    vi.advanceTimersByTime(350);
    await renderPage(SpanishPage);
    vi.useRealTimers();

    expect(dayField('Nota del miércoles, 9 de diciembre de 2026').value).toBe(
      'Dentist 10:00'
    );
    expect(metaLine()).toBe('1 nota');
  });
});
