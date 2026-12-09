const oneYearInSeconds = 60 * 60 * 24 * 365;

const withShownMonth = (home: string) => {
  const month = new URLSearchParams(window.location.search).get('month');
  return month ? `${home}?${new URLSearchParams({ month })}` : home;
};

const rememberLanguage = (language: string) => {
  document.cookie = `lang=${language}; Max-Age=${oneYearInSeconds}; Path=/; SameSite=Lax`;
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
}
