import { rememberLanguage } from './language-cookie';

const sections = [
  ...document.querySelectorAll<HTMLElement>('main section[lang]')
];
const sectionIn = (language: string | undefined) =>
  sections.find((section) => section.lang === language);

const languageOfAddress = () =>
  /^\/([a-z]{2})(?:\/|$)/.exec(window.location.pathname)?.[1];

const rememberedLanguage = () =>
  /(?:^|;\s*)lang=([^;]*)/.exec(document.cookie)?.[1];

const browserLanguage = () => navigator.languages[0]?.split('-')[0];

const shown =
  [languageOfAddress(), rememberedLanguage(), browserLanguage()]
    .map(sectionIn)
    .find(Boolean) ?? sections[0];

if (shown) {
  for (const section of sections) section.hidden = section !== shown;
  document.documentElement.lang = shown.lang;
  document.title = shown.dataset.title!;
  document
    .querySelector('[data-home]')
    ?.setAttribute(
      'href',
      shown.querySelector('a[data-language]')!.getAttribute('href')!
    );
}

for (const link of document.querySelectorAll<HTMLAnchorElement>(
  'a[data-language]'
)) {
  const follow = () => rememberLanguage(link.dataset.language!);
  link.addEventListener('click', follow);
  link.addEventListener('auxclick', follow);
}
