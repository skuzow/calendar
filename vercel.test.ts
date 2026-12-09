import { describe, expect, it } from 'vitest';
import { landingFor, vercelConfig } from '@/testing/vercel';

const config = vercelConfig();

const landing = (url: string, acceptLanguage?: string, lang?: 'en' | 'es') =>
  landingFor(config, {
    url,
    headers: acceptLanguage ? { 'Accept-Language': acceptLanguage } : {},
    cookies: lang ? { lang } : {}
  });

describe('language redirect on /', () => {
  it.each([
    'es',
    'es-ES',
    'es-419',
    'es-MX,es;q=0.9,en;q=0.8',
    'es;q=0.9',
    'ES',
    'Es-mx'
  ])('sends a first language of %s to /es/', (acceptLanguage) => {
    expect(landing('/', acceptLanguage)).toBe('/es/');
  });

  it.each(['en-US,es', 'en-US,es-ES;q=0.9', 'fr', 'en', 'eus', 'est', 'esp'])(
    'keeps %s on /',
    (acceptLanguage) => {
      expect(landing('/', acceptLanguage)).toBe('/');
    }
  );

  it('keeps a visit with no Accept-Language on /', () => {
    expect(landing('/')).toBe('/');
  });

  it('keeps a lang=en cookie on / over Spanish headers', () => {
    expect(landing('/', 'es-ES,es', 'en')).toBe('/');
  });

  it('sends a lang=es cookie to /es/ over English headers', () => {
    expect(landing('/', 'en-US,en', 'es')).toBe('/es/');
  });

  it('keeps the query string', () => {
    expect(landing('/?month=2026-12', 'es')).toBe('/es/?month=2026-12');
    expect(landing('/?month=2026-12', 'en', 'es')).toBe('/es/?month=2026-12');
  });

  it.each([
    ['es', undefined],
    ['en', 'en'],
    ['es', 'es'],
    ['en', 'es']
  ] as const)(
    'never redirects /es/ (Accept-Language %s, cookie %s)',
    (acceptLanguage, lang) => {
      expect(landing('/es/?month=2026-12', acceptLanguage, lang)).toBe(
        '/es/?month=2026-12'
      );
    }
  );

  it('redirects only on /', () => {
    expect(landing('/fonts/Geist-Variable.woff2', 'es', 'es')).toBe(
      '/fonts/Geist-Variable.woff2'
    );
  });

  it('redirects temporarily, because the answer depends on the visitor', () => {
    expect(config.redirects?.every((r) => r.permanent === false)).toBe(true);
  });
});
