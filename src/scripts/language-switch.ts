import { rememberLanguage } from './language-cookie';
import { SHOWN_MONTH_WRITTEN } from './month-navigation';

const withShownMonth = (home: string) => {
  const month = new URLSearchParams(window.location.search).get('month');
  return month ? `${home}?${new URLSearchParams({ month })}` : home;
};

for (const link of document.querySelectorAll<HTMLAnchorElement>(
  '[data-language-switch] a[data-language]'
)) {
  const home = link.getAttribute('href')!;
  const pointAtShownMonth = () =>
    link.setAttribute('href', withShownMonth(home));

  pointAtShownMonth();
  const follow = () => {
    pointAtShownMonth();
    rememberLanguage(link.dataset.language!);
  };

  link.addEventListener('click', follow);
  link.addEventListener('auxclick', follow);
  link.addEventListener('contextmenu', pointAtShownMonth);
  window.addEventListener(SHOWN_MONTH_WRITTEN, pointAtShownMonth);
}
