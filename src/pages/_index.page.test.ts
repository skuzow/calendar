import { describe, expect, it } from 'vitest';
import { footerText, renderPage } from '@/testing/page';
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
  it('tells the person their Notes stay only in this browser', async () => {
    await renderPage(IndexPage);

    expect(footerText()).toBe('Notes stay only in this browser.');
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
