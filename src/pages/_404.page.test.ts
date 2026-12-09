import { describe, expect, it } from 'vitest';
import { renderPage } from '@/testing/page';
import NotFoundPage from './404.astro';

const noClientScript = async () => undefined;

describe('unknown address', () => {
  it('says the page was not found', async () => {
    await renderPage(NotFoundPage, noClientScript);

    expect(document.title).toBe('Page not found · Calendar');
    expect(document.querySelector('h1')?.textContent?.trim()).toBe(
      'Page not found'
    );
  });

  it('links back to the calendar', async () => {
    await renderPage(NotFoundPage, noClientScript);

    const back = [...document.querySelectorAll('main a')].find(
      (link) => link.textContent?.trim() === 'Back to the calendar'
    );

    expect(back?.getAttribute('href')).toBe('/');
  });

  it('keeps search engines from indexing it', async () => {
    await renderPage(NotFoundPage, noClientScript);

    expect(
      document.querySelector('meta[name="robots"]')?.getAttribute('content')
    ).toBe('noindex');
    expect(document.querySelector('link[rel="canonical"]')).toBeNull();
  });
});
