import { en, type Dictionary } from './en';
import { es } from './es';

export const locales = ['en', 'es'] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'en';

const dictionaries: Record<Locale, Dictionary> = { en, es };

export const dictionaryFor = (locale: Locale): Dictionary =>
  dictionaries[locale];

export const languages: Record<
  Locale,
  { code: string; name: string; home: string }
> = {
  es: { code: 'ES', name: 'Español', home: '/es/' },
  en: { code: 'EN', name: 'English', home: '/' }
};
