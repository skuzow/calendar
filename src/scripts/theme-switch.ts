import { chooseTheme, currentTheme, type Theme } from './theme';

const isTheme = (value: string | undefined): value is Theme =>
  value === 'light' || value === 'dark';

export const setUpThemeSwitch = (root: ParentNode = document) => {
  const buttons = [
    ...root.querySelectorAll<HTMLButtonElement>('[data-theme-switch] button')
  ];

  const showPressed = () => {
    const theme = currentTheme();
    for (const button of buttons)
      button.setAttribute(
        'aria-pressed',
        String(button.dataset.theme === theme)
      );
  };

  for (const button of buttons)
    button.addEventListener('click', () => {
      const { theme } = button.dataset;
      if (!isTheme(theme)) return;
      chooseTheme(theme);
      showPressed();
    });

  showPressed();
};
