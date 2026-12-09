import { en, type Dictionary } from './en';

export type Locale = 'en';

const dictionaries: Record<Locale, Dictionary> = { en };

export const dictionaryFor = (locale: Locale): Dictionary =>
  dictionaries[locale];
