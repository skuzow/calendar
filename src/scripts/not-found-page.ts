import { rememberLanguage } from './language-cookie';

for (const link of document.querySelectorAll<HTMLAnchorElement>(
  'a[data-language]'
)) {
  const follow = () => rememberLanguage(link.dataset.language!);
  link.addEventListener('click', follow);
  link.addEventListener('auxclick', follow);
}
