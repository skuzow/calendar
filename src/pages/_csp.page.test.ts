import { createHash } from 'node:crypto';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import { headersFor, vercelConfig } from '@/testing/vercel';
import EnglishPage from './index.astro';
import SpanishPage from './es/index.astro';
import NotFoundPage from './404.astro';

const pages = [
  ['/', EnglishPage],
  ['/es/', SpanishPage],
  ['/404', NotFoundPage]
] as const;

const directives = (pathname: string) => {
  const csp = headersFor(vercelConfig(), pathname)['Content-Security-Policy'];
  return new Map(
    (csp ?? '')
      .split(';')
      .map((directive) => directive.trim().split(/\s+/))
      .filter(([name]) => name)
      .map(([name, ...sources]) => [name, sources])
  );
};

const rendered = async (page: (typeof pages)[number][1]) => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(page);
  return new DOMParser().parseFromString(html, 'text/html');
};

const inlineScripts = async (page: (typeof pages)[number][1]) =>
  [...(await rendered(page)).querySelectorAll('script:not([src])')].map(
    (script) => script.textContent ?? ''
  );

const inlineStyles = async (page: (typeof pages)[number][1]) =>
  [...(await rendered(page)).querySelectorAll('style, [style]')].map(
    (element) => element.outerHTML
  );

const sha256 = (source: string) =>
  `'sha256-${createHash('sha256').update(source).digest('base64')}'`;

describe.each(pages)('Content-Security-Policy on %s', (pathname, page) => {
  it('allows every inline script by its hash', async () => {
    const scripts = await inlineScripts(page);

    expect(scripts.length).toBeGreaterThan(0);
    for (const script of scripts)
      expect(directives(pathname).get('script-src')).toContain(sha256(script));
  });

  it('holds no inline styles, because style-src allows only the site itself', async () => {
    expect(directives(pathname).get('style-src')).toEqual(["'self'"]);
    expect(await inlineStyles(page)).toEqual([]);
  });

  it('allows nothing but the site itself, hashed scripts and drawn images', () => {
    const sources = [...directives(pathname).values()].flat();
    const allowed = /^(?:'self'|'none'|'sha256-[A-Za-z0-9+/]+=*'|data:|blob:)$/;

    expect(directives(pathname).get('default-src')).toEqual(["'self'"]);
    expect(sources.filter((source) => !allowed.test(source))).toEqual([]);
  });
});
