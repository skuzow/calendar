export type Theme = 'light' | 'dark';

export const THEME_KEY = 'calendar:theme';

const DARK_CLASS = 'dark';

export const themeBootScript = `(function(){var t;try{t=localStorage.getItem('${THEME_KEY}')}catch(e){}if(t!=='light'&&t!=='dark')t=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.classList.toggle('${DARK_CLASS}',t==='dark')})()`;

export const currentTheme = (): Theme =>
  document.documentElement.classList.contains(DARK_CLASS) ? 'dark' : 'light';

const storeTheme = (theme: Theme) => {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    return;
  }
};

export const chooseTheme = (theme: Theme) => {
  document.documentElement.classList.toggle(DARK_CLASS, theme === 'dark');
  storeTheme(theme);
};
