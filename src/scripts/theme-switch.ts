import { chooseTheme, currentTheme, isTheme } from './theme';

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
