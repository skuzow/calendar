import { describe, expect, it } from 'vitest';
import { GET as robots } from './robots.txt';
import { GET as sitemap } from './sitemap.xml';

const body = async (endpoint: () => Response | Promise<Response>) =>
  (await endpoint()).text();

describe('crawlers', () => {
  it('lets every crawler in and points it to the sitemap', async () => {
    expect(await body(robots)).toBe(
      'User-agent: *\nAllow: /\n\nSitemap: https://calendar.skuzow.com/sitemap.xml\n'
    );
  });

  it('lists the English and Spanish pages in the sitemap', async () => {
    const urls = [...(await body(sitemap)).matchAll(/<loc>(.*?)<\/loc>/g)].map(
      ([, url]) => url
    );

    expect(urls).toEqual([
      'https://calendar.skuzow.com/',
      'https://calendar.skuzow.com/es/'
    ]);
  });

  it('serves the sitemap as XML', async () => {
    const response = await sitemap();

    expect(response.headers.get('Content-Type')).toBe(
      'application/xml; charset=utf-8'
    );
    expect(await response.text()).toMatch(
      /^<\?xml version="1.0" encoding="UTF-8"\?>\n<urlset xmlns="http:\/\/www.sitemaps.org\/schemas\/sitemap\/0.9">/
    );
  });
});
