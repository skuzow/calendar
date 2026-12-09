import { languages, locales, type Locale } from '@/i18n';

export const site = import.meta.env.SITE;

export const pageUrl = (locale: Locale) =>
  new URL(languages[locale].home, site).href;

export const ogImageUrl = (locale: Locale) =>
  new URL(`/og/${locale}.png`, site).href;

export const pageUrls = () => locales.map(pageUrl);
