import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderPage } from '@/testing/page';
import { currentTheme } from '@/scripts/theme';
import IndexPage from './index.astro';

const systemPrefers = (scheme: 'light' | 'dark' | 'unknown') =>
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query: string) =>
      ({
        matches: query === `(prefers-color-scheme: ${scheme})`,
        media: query
      }) as MediaQueryList
  );

const isDark = () => document.documentElement.classList.contains('dark');

const themeButton = (name: string) => {
  const button = [
    ...document.querySelectorAll<HTMLButtonElement>(
      '[role="group"][aria-label="Theme"] button'
    )
  ].find((candidate) => candidate.getAttribute('aria-label') === name);
  if (!button) throw new Error(`no theme button named ${name}`);
  return button;
};

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe('theme', () => {
  it('follows a dark system theme when nothing is stored', async () => {
    systemPrefers('dark');

    await renderPage(IndexPage);

    expect(isDark()).toBe(true);
    expect(themeButton('Dark theme').getAttribute('aria-pressed')).toBe('true');
    expect(themeButton('Light theme').getAttribute('aria-pressed')).toBe(
      'false'
    );
  });

  it('follows a light system theme when nothing is stored', async () => {
    systemPrefers('light');

    await renderPage(IndexPage);

    expect(isDark()).toBe(false);
  });

  it('falls back to light when the system theme is unknown', async () => {
    systemPrefers('unknown');

    await renderPage(IndexPage);

    expect(isDark()).toBe(false);
    expect(themeButton('Light theme').getAttribute('aria-pressed')).toBe(
      'true'
    );
  });

  it('stores a switch and applies it on reload over the system theme', async () => {
    systemPrefers('light');
    await renderPage(IndexPage);

    themeButton('Dark theme').click();

    expect(isDark()).toBe(true);
    expect(localStorage.getItem('calendar:theme')).toBe('dark');
    expect(themeButton('Dark theme').getAttribute('aria-pressed')).toBe('true');

    await renderPage(IndexPage);

    expect(isDark()).toBe(true);
    expect(themeButton('Dark theme').getAttribute('aria-pressed')).toBe('true');
  });

  it('ignores a stored value that is not a theme', async () => {
    systemPrefers('dark');
    localStorage.setItem('calendar:theme', 'sepia');

    await renderPage(IndexPage);

    expect(isDark()).toBe(true);
  });

  it('applies the theme in head before any stylesheet', async () => {
    await renderPage(IndexPage);

    const headChildren = [...document.head.children];
    const themeScript = headChildren.findIndex(
      (element) =>
        element.tagName === 'SCRIPT' && element.textContent?.includes('theme')
    );
    const firstStylesheet = headChildren.findIndex(
      (element) =>
        element.tagName === 'STYLE' ||
        (element.tagName === 'LINK' &&
          element.getAttribute('rel') === 'stylesheet')
    );

    expect(themeScript).toBeGreaterThanOrEqual(0);
    if (firstStylesheet >= 0) expect(themeScript).toBeLessThan(firstStylesheet);
  });

  it('gives the Month Image the theme on screen', async () => {
    systemPrefers('light');
    await renderPage(IndexPage);
    expect(currentTheme()).toBe('light');

    themeButton('Dark theme').click();

    expect(currentTheme()).toBe('dark');
  });
});
