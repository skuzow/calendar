export const themes = ['light', 'dark'] as const;

export type Theme = (typeof themes)[number];

export const THEME_KEY = 'calendar:theme';

const DARK: Theme = 'dark';

export const isTheme = (value: unknown): value is Theme =>
  themes.includes(value as Theme);

const notATheme = themes.map((theme) => `t!=='${theme}'`).join('&&');

export const themeBootScript = `(function(){var t;try{t=localStorage.getItem('${THEME_KEY}')}catch(e){}if(${notATheme})t=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'${DARK}':'light';document.documentElement.classList.toggle('${DARK}',t==='${DARK}')})()`;

export const currentTheme = (): Theme =>
  document.documentElement.classList.contains(DARK) ? 'dark' : 'light';

export const tokenOnScreen = (token: string) =>
  getComputedStyle(document.documentElement)
    .getPropertyValue(`--${token}`)
    .trim();

const storeTheme = (theme: Theme) => {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    return;
  }
};

export const chooseTheme = (theme: Theme) => {
  document.documentElement.classList.toggle(DARK, theme === DARK);
  storeTheme(theme);
};
