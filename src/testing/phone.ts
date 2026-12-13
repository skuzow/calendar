interface HappyDomWindow {
  happyDOM: {
    setViewport(viewport: { width: number; height: number }): void;
  };
}

const setViewport = (width: number, height: number) =>
  (window as unknown as HappyDomWindow).happyDOM.setViewport({ width, height });

export const atPhoneWidth = () => setViewport(390, 844);

export const atDesktopWidth = () => setViewport(1024, 768);

export const dayEditor = () => {
  const field = document.querySelector<HTMLTextAreaElement>('#day-field');
  if (!field) throw new Error('No Day editor field');
  return field;
};

export const dayEditorLabel = () =>
  document.querySelector(`label[for="${dayEditor().id}"]`)?.textContent?.trim();

export const dayButtons = () => [
  ...document.querySelectorAll<HTMLButtonElement>('[data-day] button')
];

export const dayButton = (name: string) => {
  const button = dayButtons().find(
    (candidate) => candidate.getAttribute('aria-label') === name
  );
  if (!button) throw new Error(`No Day button named "${name}"`);
  return button;
};

export const selectedDays = () =>
  dayButtons()
    .filter((button) => button.getAttribute('aria-pressed') === 'true')
    .map((button) => button.getAttribute('aria-label'));

const hasDot = (day: HTMLElement) => {
  const dot = day.querySelector('[data-dot]');
  return dot !== null && 'noted' in day.dataset;
};

export const daysWithDot = () =>
  [...document.querySelectorAll<HTMLElement>('[data-day]')]
    .filter(hasDot)
    .map((day) => day.querySelector('[data-numeral]')!.textContent!.trim());

export const monthNotesList = () => {
  const list = document.querySelector('[data-month-notes]');
  if (!list) throw new Error('No list of the month’s Notes');
  return list;
};

export const monthNotesRows = () =>
  [...monthNotesList().querySelectorAll('li')].map((row) =>
    [...row.querySelectorAll('span')]
      .map((part) => part.textContent!.trim())
      .join(' ')
  );

export const monthNotesRow = (text: string) => {
  const row = [...monthNotesList().querySelectorAll('li button')].find(
    (button) => button.textContent!.includes(text)
  );
  if (!row) throw new Error(`No row for "${text}"`);
  return row as HTMLButtonElement;
};

const hiddenBy =
  (hidingClass: string) =>
  (element: Element | null): boolean =>
    element !== null &&
    (element.classList.contains(hidingClass) ||
      element.hasAttribute('hidden') ||
      hiddenBy(hidingClass)(element.parentElement));

const hiddenOnPhone = hiddenBy('max-sm:hidden');

const hiddenOnDesktop = hiddenBy('sm:hidden');

const controls = () => [
  ...document.querySelectorAll<HTMLElement>(
    'a[href], button, textarea, input:not([type=hidden]), select'
  )
];

export const phoneControls = () =>
  controls().filter((control) => !hiddenOnPhone(control));

export const desktopControls = () =>
  controls().filter((control) => !hiddenOnDesktop(control));

export const monthTitleButton = () => {
  const button = [
    ...document.querySelectorAll<HTMLButtonElement>('h1 button')
  ].find((candidate) => !hiddenOnPhone(candidate));
  if (!button) throw new Error('No month title button on phones');
  return button;
};

export const isSwitchSegment = (control: HTMLElement) =>
  control.closest('[data-language-switch], [data-theme-switch]') !== null;
