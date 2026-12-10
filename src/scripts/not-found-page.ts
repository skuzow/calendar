import { defaultLocale, locales, type Locale } from '@/i18n';
import { rememberLanguage, rememberedLanguage } from './language-cookie';

const asLocale = (candidate: string | undefined): Locale | undefined =>
  locales.find((locale) => locale === candidate?.toLowerCase());

const languageOfAddress = () => {
  const prefix = window.location.pathname.split('/')[1]?.toLowerCase();
  return prefix === defaultLocale ? undefined : prefix;
};

const browserLanguage = () => navigator.languages[0]?.split('-')[0];

const shownLanguage =
  [languageOfAddress(), rememberedLanguage(), browserLanguage()]
    .map(asLocale)
    .find(Boolean) ?? defaultLocale;

const sections = document.querySelectorAll<HTMLElement>('main section[lang]');

for (const section of sections) {
  const shown = section.lang === shownLanguage;
  section.hidden = !shown;
  if (!shown) continue;
  document.documentElement.lang = shownLanguage;
  document.title = section.dataset.title!;
  document
    .querySelector('[data-home-link]')
    ?.setAttribute('href', section.dataset.home!);
}

for (const link of document.querySelectorAll<HTMLAnchorElement>(
  'a[data-language]'
)) {
  const follow = () => rememberLanguage(link.dataset.language!);
  link.addEventListener('click', follow);
  link.addEventListener('auxclick', follow);
}
