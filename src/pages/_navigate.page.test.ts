import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { dayField, pressKey, startOn } from '@/testing/days';
import { renderPage } from '@/testing/page';
import { desktopControls } from '@/testing/phone';
import Page from './index.astro';

vi.mock('@/scripts/draw-month-image', () => ({
  drawMonthImage: async () => new Blob(['png'], { type: 'image/png' })
}));

const shownMonth = () =>
  ['[data-month-name]', '[data-year]']
    .map((part) => document.querySelector(part)!.textContent!.trim())
    .join(' ');

const visitAt = (address: string) =>
  window.history.replaceState(null, '', address);

const openOn = async (address: string) => {
  visitAt(address);
  await renderPage(Page);
};

beforeEach(() => {
  localStorage.clear();
  startOn(new Date(2026, 11, 9, 10, 0));
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  visitAt('/');
});

const button = (name: string) => {
  const found = [...document.querySelectorAll('button')].find(
    (candidate) =>
      (candidate.getAttribute('aria-label') ??
        candidate.textContent!.trim()) === name
  );
  if (!found) throw new Error(`No button named "${name}"`);
  return found;
};

const isDisabled = (control: HTMLButtonElement) =>
  control.disabled || control.hasAttribute('data-disabled');

const addressMonth = () =>
  new URLSearchParams(window.location.search).get('month');

const watchHistory = () => ({
  replaced: vi.spyOn(window.history, 'replaceState'),
  pushed: vi.spyOn(window.history, 'pushState')
});

const selectTrigger = (name: string) => {
  const trigger = document.querySelector<HTMLElement>(
    `[data-slot="select-trigger"][aria-label="${name}"]`
  );
  if (!trigger) throw new Error(`No Select named "${name}"`);
  return trigger;
};

const selectOptions = (name: string) =>
  [
    ...document.querySelectorAll<HTMLElement>(
      `[data-slot="select-content"][aria-label="${name}"] [data-slot="select-item"]`
    )
  ].map((option) => option.textContent!.trim());

const choose = (name: string, label: string) => {
  selectTrigger(name).click();
  const option = [
    ...document.querySelectorAll<HTMLElement>(
      `[data-slot="select-content"][aria-label="${name}"] [data-slot="select-item"]`
    )
  ].find((candidate) => candidate.textContent!.trim() === label);
  if (!option) throw new Error(`No option "${label}" in "${name}"`);
  option.click();
};

const selectedText = (name: string) => selectTrigger(name).textContent!.trim();

describe('moving between months', () => {
  it('moves to the month and year chosen in the Selects', async () => {
    await openOn('/');
    const history = watchHistory();

    choose('Month', 'june');
    expect(shownMonth()).toBe('june 2026');
    expect(addressMonth()).toBe('2026-06');

    choose('Year', '2030');
    expect(shownMonth()).toBe('june 2030');
    expect(addressMonth()).toBe('2030-06');

    expect(history.replaced).toHaveBeenCalledTimes(2);
  });

  it('shows the Shown Month in the Selects', async () => {
    await openOn('/?month=2027-03');
    expect([selectedText('Month'), selectedText('Year')]).toEqual([
      'march',
      '2027'
    ]);

    button('Previous month').click();
    button('Previous month').click();
    button('Previous month').click();
    expect([selectedText('Month'), selectedText('Year')]).toEqual([
      'december',
      '2026'
    ]);
  });

  it('lists lowercase month names and ten years either side of today', async () => {
    await openOn('/');

    expect(selectOptions('Month')).toEqual([
      'january',
      'february',
      'march',
      'april',
      'may',
      'june',
      'july',
      'august',
      'september',
      'october',
      'november',
      'december'
    ]);
    const years = selectOptions('Year');
    expect([years[0], years.at(-1), years.length]).toEqual([
      '2016',
      '2036',
      21
    ]);
  });

  it('widens the year list to include a far Shown Month', async () => {
    await openOn('/?month=1999-07');

    expect(selectOptions('Year')[0]).toBe('1999');
    expect(selectOptions('Year').at(-1)).toBe('2036');
    expect(selectedText('Year')).toBe('1999');

    choose('Year', '2000');
    expect(shownMonth()).toBe('july 2000');
    expect(selectOptions('Year')[0]).toBe('2000');

    button('Today').click();
    expect(selectOptions('Year')[0]).toBe('2016');
  });

  it('moves to the next and previous month with the arrows', async () => {
    await openOn('/');
    const history = watchHistory();

    button('Next month').click();
    expect(shownMonth()).toBe('january 2027');
    expect(addressMonth()).toBe('2027-01');

    button('Previous month').click();
    button('Previous month').click();
    expect(shownMonth()).toBe('november 2026');
    expect(addressMonth()).toBe('2026-11');

    expect(history.replaced).toHaveBeenCalledTimes(3);
    expect(history.pushed).not.toHaveBeenCalled();
  });

  it("goes back to today's month with Today", async () => {
    await openOn('/?month=2027-03');
    const history = watchHistory();

    button('Today').click();

    expect(shownMonth()).toBe('december 2026');
    expect(addressMonth()).toBe('2026-12');
    expect(history.replaced).toHaveBeenCalledOnce();
  });

  it("disables Today only while today's month is shown", async () => {
    await openOn('/');
    expect(isDisabled(button('Today'))).toBe(true);

    button('Next month').click();
    expect(isDisabled(button('Today'))).toBe(false);

    button('Today').click();
    expect(isDisabled(button('Today'))).toBe(true);
  });
});

describe('the month controls on wider screens', () => {
  it('keeps the title as plain text beside Today, the arrows and the Selects', async () => {
    await openOn('/');

    const offered = desktopControls().map(
      (control) =>
        control.getAttribute('aria-label') ?? control.textContent!.trim()
    );
    expect(
      desktopControls().filter((control) => control.closest('h1'))
    ).toEqual([]);
    expect(offered).toEqual(
      expect.arrayContaining([
        'Today',
        'Previous month',
        'Next month',
        'Month',
        'Year'
      ])
    );
  });
});

describe('moving between months from the keyboard', () => {
  it('moves with ← and → and goes to today with T when no field has focus', async () => {
    await openOn('/');

    pressKey(document.body, 'ArrowRight');
    pressKey(document.body, 'ArrowRight');
    expect(shownMonth()).toBe('february 2027');
    expect(addressMonth()).toBe('2027-02');

    pressKey(document.body, 'ArrowLeft');
    expect(shownMonth()).toBe('january 2027');

    pressKey(document.body, 't');
    expect(shownMonth()).toBe('december 2026');
    expect(addressMonth()).toBe('2026-12');

    pressKey(document.body, 'ArrowLeft');
    pressKey(document.body, 'T');
    expect(shownMonth()).toBe('december 2026');
  });

  it('leaves the month alone while typing in a Day', async () => {
    await openOn('/');
    const field = dayField('Note for Wednesday, december 9, 2026');
    field.focus();

    for (const key of ['ArrowLeft', 'ArrowRight', 't', 'T'])
      pressKey(field, key);

    expect(shownMonth()).toBe('december 2026');
    expect(addressMonth()).toBeNull();
  });

  it('leaves the month alone while the Export sheet is open', async () => {
    await openOn('/');
    button('Export').click();
    const download = button('Download');
    download.focus();

    for (const key of ['ArrowLeft', 'ArrowRight', 't']) pressKey(download, key);
    pressKey(document.body, 'ArrowRight');
    expect(shownMonth()).toBe('december 2026');

    button('Close').click();
    pressKey(document.body, 'ArrowRight');
    expect(shownMonth()).toBe('january 2027');
  });

  it('ignores the keys when pressed with a modifier', async () => {
    await openOn('/');

    document.body.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowRight',
        altKey: true,
        bubbles: true
      })
    );
    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 't', metaKey: true, bubbles: true })
    );

    expect(shownMonth()).toBe('december 2026');
  });
});

describe('the Shown Month in the address', () => {
  it('opens on the month named in ?month', async () => {
    await openOn('/?month=2027-03');

    expect(shownMonth()).toBe('march 2027');
  });

  it("opens on today's month when ?month is not a month", async () => {
    await openOn('/?month=nonsense');

    expect(shownMonth()).toBe('december 2026');
  });
});
