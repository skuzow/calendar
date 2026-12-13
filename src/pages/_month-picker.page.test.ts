import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { startOn } from '@/testing/days';
import { renderPage } from '@/testing/page';
import {
  atPhoneWidth,
  dayEditor,
  dayEditorLabel,
  monthTitleButton,
  phoneControls,
  selectedDays
} from '@/testing/phone';
import IndexPage from './index.astro';
import SpanishPage from './es/index.astro';

const shownMonth = () =>
  ['[data-month-name]', '[data-year]']
    .map((part) => monthTitleButton().querySelector(part)!.textContent!.trim())
    .join(' ');

const monthPanel = () => {
  const id = monthTitleButton().getAttribute('aria-controls');
  const panel = id ? document.getElementById(id) : null;
  if (!panel) throw new Error('No panel for the month title');
  return panel;
};

const monthChoices = () => [
  ...monthPanel().querySelectorAll<HTMLButtonElement>('button[aria-pressed]')
];

const yearButton = (name: string) => {
  const button = [
    ...monthPanel().querySelectorAll<HTMLButtonElement>('button')
  ].find((candidate) => candidate.getAttribute('aria-label') === name);
  if (!button) throw new Error(`No year button named "${name}" in the panel`);
  return button;
};

const isDisabled = (button: HTMLButtonElement) =>
  button.disabled || button.getAttribute('aria-disabled') === 'true';

const browsedYear = () =>
  monthPanel().querySelector('[aria-live="polite"]')!.textContent!.trim();

const monthChoice = (name: string) => {
  const choice = monthChoices().find(
    (candidate) => candidate.getAttribute('aria-label') === name
  );
  if (!choice) throw new Error(`No month named "${name}" in the panel`);
  return choice;
};

const pressedMonths = () =>
  monthChoices()
    .filter((choice) => choice.getAttribute('aria-pressed') === 'true')
    .map((choice) => choice.getAttribute('aria-label'));

const markedMonths = () =>
  monthChoices()
    .filter((choice) =>
      [...choice.querySelectorAll<HTMLElement>('[aria-hidden="true"]')].some(
        (mark) => !mark.hidden
      )
    )
    .map((choice) => choice.getAttribute('aria-label'));

const offeredOnPhone = (name: string) =>
  phoneControls().some(
    (control) =>
      (control.getAttribute('aria-label') ?? control.textContent!.trim()) ===
      name
  );

const phoneControl = (name: string) => {
  const control = phoneControls().find(
    (candidate) =>
      (candidate.getAttribute('aria-label') ??
        candidate.textContent!.trim()) === name
  );
  if (!control) throw new Error(`No phone control named "${name}"`);
  return control;
};

const todayButton = () => phoneControl('Today');

const expanded = () => monthTitleButton().getAttribute('aria-expanded');

beforeEach(() => {
  localStorage.clear();
  startOn(new Date(2026, 11, 9, 10, 0));
  atPhoneWidth();
});

afterEach(() => {
  vi.useRealTimers();
  window.history.replaceState(null, '', '/');
});

describe('the phone month title', () => {
  it('opens the month panel and closes it again without changing the Shown Month', async () => {
    await renderPage(IndexPage);
    expect(phoneControls()).toContain(monthTitleButton());
    expect(expanded()).toBe('false');
    expect(monthPanel().hidden).toBe(true);

    monthTitleButton().click();
    expect(expanded()).toBe('true');
    expect(monthPanel().hidden).toBe(false);
    expect(monthPanel().getAttribute('role')).toBe('group');
    expect(monthPanel().getAttribute('aria-label')).toBe('Choose month');

    monthTitleButton().click();
    expect(expanded()).toBe('false');
    expect(monthPanel().hidden).toBe(true);
    expect(shownMonth()).toBe('december 2026');
    expect(window.location.search).toBe('');
  });

  it("lists the Shown Month's year with the Shown Month pressed and Today's Month marked", async () => {
    window.history.replaceState(null, '', '/?month=2026-06');
    await renderPage(IndexPage);
    monthTitleButton().click();

    expect(monthChoices().map((choice) => choice.textContent!.trim())).toEqual([
      'jan',
      'feb',
      'mar',
      'apr',
      'may',
      'jun',
      'jul',
      'aug',
      'sep',
      'oct',
      'nov',
      'dec'
    ]);
    expect(monthChoices()[0]!.getAttribute('aria-label')).toBe('january 2026');
    expect(pressedMonths()).toEqual(['june 2026']);
    expect(markedMonths()).toEqual(['december 2026']);
  });

  it('shows the chosen month, writes it in the address, selects its first Day and closes the panel', async () => {
    await renderPage(IndexPage);
    monthTitleButton().click();

    monthChoice('march 2026').click();

    expect(shownMonth()).toBe('march 2026');
    expect(new URLSearchParams(window.location.search).get('month')).toBe(
      '2026-03'
    );
    expect(selectedDays()).toEqual(['Sunday, march 1, 2026']);
    expect(dayEditorLabel()).toBe('Sunday, march 1');
    expect(expanded()).toBe('false');
    expect(monthPanel().hidden).toBe(true);

    monthTitleButton().click();
    expect(pressedMonths()).toEqual(['march 2026']);
    expect(markedMonths()).toEqual(['december 2026']);
  });

  it('follows the Shown Month into another year', async () => {
    await renderPage(IndexPage);

    document.querySelector<HTMLButtonElement>('[data-step="1"]')!.click();
    monthTitleButton().click();

    expect(pressedMonths()).toEqual(['january 2027']);
    expect(markedMonths()).toEqual([]);
  });

  it('offers only Today and the month arrows below the title', async () => {
    await renderPage(IndexPage);

    expect(offeredOnPhone('Month')).toBe(false);
    expect(offeredOnPhone('Year')).toBe(false);
    expect(offeredOnPhone('Today')).toBe(true);
    expect(offeredOnPhone('Previous month')).toBe(true);
    expect(offeredOnPhone('Next month')).toBe(true);
  });

  it('labels the panel and its months in Spanish on /es/', async () => {
    window.history.replaceState(null, '', '/es/');
    await renderPage(SpanishPage);
    monthTitleButton().click();

    expect(monthPanel().getAttribute('aria-label')).toBe('Elegir mes');
    expect(monthChoices().map((choice) => choice.textContent!.trim())).toEqual([
      'ene',
      'feb',
      'mar',
      'abr',
      'may',
      'jun',
      'jul',
      'ago',
      'sep',
      'oct',
      'nov',
      'dic'
    ]);
    expect(pressedMonths()).toEqual(['diciembre 2026']);
  });
});

describe('the year row in the phone month panel', () => {
  it('browses years without changing the Shown Month or the address', async () => {
    await renderPage(IndexPage);
    monthTitleButton().click();
    expect(browsedYear()).toBe('2026');

    yearButton('Next year').click();
    expect(browsedYear()).toBe('2027');
    expect(monthChoices()[0]!.getAttribute('aria-label')).toBe('january 2027');

    yearButton('Previous year').click();
    yearButton('Previous year').click();
    expect(browsedYear()).toBe('2025');
    expect(shownMonth()).toBe('december 2026');
    expect(window.location.search).toBe('');
    expect(selectedDays()).toEqual(['Wednesday, december 9, 2026']);
  });

  it("presses the Shown Month and marks Today's Month only in the year that holds them", async () => {
    window.history.replaceState(null, '', '/?month=2027-03');
    await renderPage(IndexPage);
    monthTitleButton().click();
    expect(pressedMonths()).toEqual(['march 2027']);
    expect(markedMonths()).toEqual([]);

    yearButton('Previous year').click();
    expect(pressedMonths()).toEqual([]);
    expect(markedMonths()).toEqual(['december 2026']);
  });

  it('shows a month chosen in a browsed year and selects its first Day', async () => {
    await renderPage(IndexPage);
    monthTitleButton().click();
    yearButton('Previous year').click();
    yearButton('Previous year').click();

    monthChoice('may 2024').click();

    expect(shownMonth()).toBe('may 2024');
    expect(new URLSearchParams(window.location.search).get('month')).toBe(
      '2024-05'
    );
    expect(selectedDays()).toEqual(['Wednesday, may 1, 2024']);
    expect(expanded()).toBe('false');
  });

  it('disables each year button at its end of the range', async () => {
    await renderPage(IndexPage);
    monthTitleButton().click();

    for (let step = 0; step < 10; step++) yearButton('Previous year').click();
    expect(browsedYear()).toBe('2016');
    expect(isDisabled(yearButton('Previous year'))).toBe(true);
    expect(isDisabled(yearButton('Next year'))).toBe(false);
    yearButton('Previous year').click();
    expect(browsedYear()).toBe('2016');

    for (let step = 0; step < 20; step++) yearButton('Next year').click();
    expect(browsedYear()).toBe('2036');
    expect(isDisabled(yearButton('Next year'))).toBe(true);
    expect(isDisabled(yearButton('Previous year'))).toBe(false);
  });

  it("widens the range to the Shown Month's year", async () => {
    window.history.replaceState(null, '', '/?month=2040-01');
    await renderPage(IndexPage);
    monthTitleButton().click();

    expect(browsedYear()).toBe('2040');
    expect(isDisabled(yearButton('Next year'))).toBe(true);
    for (let step = 0; step < 24; step++) yearButton('Previous year').click();
    expect(browsedYear()).toBe('2016');
    expect(isDisabled(yearButton('Previous year'))).toBe(true);
  });

  it("starts on the Shown Month's year each time the panel opens", async () => {
    await renderPage(IndexPage);
    monthTitleButton().click();
    yearButton('Next year').click();
    yearButton('Next year').click();

    monthTitleButton().click();
    monthTitleButton().click();

    expect(browsedYear()).toBe('2026');
    expect(pressedMonths()).toEqual(['december 2026']);
  });

  it('names the year buttons in Spanish on /es/', async () => {
    window.history.replaceState(null, '', '/es/');
    await renderPage(SpanishPage);
    monthTitleButton().click();

    yearButton('Año siguiente').click();
    expect(browsedYear()).toBe('2027');
    yearButton('Año anterior').click();
    expect(browsedYear()).toBe('2026');
  });
});

describe('closing the month panel', () => {
  it("shows Today's Month and closes the panel on Today", async () => {
    window.history.replaceState(null, '', '/?month=2026-06');
    await renderPage(IndexPage);
    monthTitleButton().click();

    todayButton().click();

    expect(shownMonth()).toBe('december 2026');
    expect(expanded()).toBe('false');
    expect(monthPanel().hidden).toBe(true);
  });

  it.each([
    ['Previous month', 'november 2026'],
    ['Next month', 'january 2027']
  ])(
    'moves the Shown Month and closes the panel on %s',
    async (arrow, month) => {
      await renderPage(IndexPage);
      monthTitleButton().click();

      phoneControl(arrow).click();

      expect(shownMonth()).toBe(month);
      expect(expanded()).toBe('false');
      expect(monthPanel().hidden).toBe(true);
    }
  );

  it.each([
    ['ArrowLeft', 'may 2026'],
    ['ArrowRight', 'july 2026'],
    ['t', 'december 2026']
  ])(
    'moves the Shown Month and closes the panel on the %s shortcut',
    async (key, month) => {
      window.history.replaceState(null, '', '/?month=2026-06');
      await renderPage(IndexPage);
      monthTitleButton().click();

      monthTitleButton().dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true })
      );

      expect(shownMonth()).toBe(month);
      expect(expanded()).toBe('false');
      expect(monthPanel().hidden).toBe(true);
    }
  );

  it('puts focus on the title when a month chosen in the panel closes it', async () => {
    await renderPage(IndexPage);
    monthTitleButton().click();
    monthChoice('march 2026').focus();

    monthChoice('march 2026').click();

    expect(monthPanel().hidden).toBe(true);
    expect(document.activeElement).toBe(monthTitleButton());
  });

  it('puts focus on the title when a shortcut closes the panel from inside it', async () => {
    await renderPage(IndexPage);
    monthTitleButton().click();
    monthChoice('march 2026').focus();

    monthChoice('march 2026').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })
    );

    expect(shownMonth()).toBe('january 2027');
    expect(monthPanel().hidden).toBe(true);
    expect(document.activeElement).toBe(monthTitleButton());
  });

  it('leaves focus on a month arrow that closes the panel', async () => {
    await renderPage(IndexPage);
    monthTitleButton().click();
    phoneControl('Next month').focus();

    phoneControl('Next month').click();

    expect(monthPanel().hidden).toBe(true);
    expect(document.activeElement).toBe(phoneControl('Next month'));
  });

  it('closes the panel on Esc and puts focus on the title', async () => {
    await renderPage(IndexPage);
    monthTitleButton().click();
    monthChoice('march 2026').focus();

    monthChoice('march 2026').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
    );

    expect(expanded()).toBe('false');
    expect(monthPanel().hidden).toBe(true);
    expect(document.activeElement).toBe(monthTitleButton());
    expect(shownMonth()).toBe('december 2026');
  });

  it('closes the panel on Esc from the Day editor and puts focus on the title', async () => {
    await renderPage(IndexPage);
    monthTitleButton().click();
    dayEditor().focus();

    dayEditor().dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
    );

    expect(expanded()).toBe('false');
    expect(monthPanel().hidden).toBe(true);
    expect(document.activeElement).toBe(monthTitleButton());
  });

  it('stays open after a tap outside the panel', async () => {
    await renderPage(IndexPage);
    monthTitleButton().click();

    const outside = document.querySelector('main')!;
    for (const type of ['pointerdown', 'mousedown', 'pointerup', 'mouseup'])
      outside.dispatchEvent(new MouseEvent(type, { bubbles: true }));
    outside.click();

    expect(expanded()).toBe('true');
    expect(monthPanel().hidden).toBe(false);
  });
});
