import { describe, expect, it } from 'vitest';
import { footerStamp, renderPage } from '@/testing/page';
import IndexPage from './index.astro';

const requestedUrls = () =>
  [
    ...document.querySelectorAll(
      '[src], link[href]:not([rel="canonical"], [rel="alternate"])'
    )
  ].map(
    (element) => element.getAttribute('src') ?? element.getAttribute('href')!
  );

describe('calendar page', () => {
  it('stamps the footer with where things are stored', async () => {
    await renderPage(IndexPage);

    expect(footerStamp()).toBe('Stored in this browser');
  });

  it('names Calendar in the footer as text, leaving a single link home', async () => {
    await renderPage(IndexPage);

    const linksNamedCalendar = [...document.querySelectorAll('a')].filter(
      (link) => link.textContent?.trim() === 'Calendar'
    );

    expect(document.querySelector('footer')?.textContent).toContain('Calendar');
    expect(linksNamedCalendar).toHaveLength(1);
    expect(
      document.querySelector('footer')?.contains(linksNamedCalendar[0]!)
    ).toBe(false);
  });

  it('holds the language and theme switches in the footer, not in the main content', async () => {
    await renderPage(IndexPage);

    const languageSwitch = document.querySelector('nav[aria-label="Language"]');
    const themeSwitch = document.querySelector(
      '[role="group"][aria-label="Theme"]'
    );
    const footer = document.querySelector('footer')!;
    const main = document.querySelector('main')!;

    expect(footer.contains(languageSwitch)).toBe(true);
    expect(footer.contains(themeSwitch)).toBe(true);
    expect(main.contains(languageSwitch)).toBe(false);
    expect(main.contains(themeSwitch)).toBe(false);
  });

  it('preloads Geist and Geist Mono from the site itself', async () => {
    await renderPage(IndexPage);

    const preloaded = [
      ...document.querySelectorAll('link[rel="preload"][as="font"]')
    ].map((link) => link.getAttribute('href'));

    expect(preloaded).toEqual([
      '/fonts/Geist-Variable.woff2',
      '/fonts/GeistMono-Variable.woff2'
    ]);
  });

  it('requests nothing from another host', async () => {
    await renderPage(IndexPage);

    for (const url of requestedUrls()) expect(url).toMatch(/^\/(?!\/)/);
  });
});
