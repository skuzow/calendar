import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  dayField,
  dayFieldLabels,
  dayFields,
  dayNumerals,
  metaLine,
  NOTES_KEY,
  pressKey,
  startOn,
  storedNotes,
  typeInto
} from '@/testing/days';
import { renderPage } from '@/testing/page';
import IndexPage from './index.astro';

const december9 = 'Note for Wednesday, december 9, 2026';

beforeEach(() => {
  localStorage.clear();
  startOn(new Date(2026, 11, 9, 10, 0));
});

afterEach(() => {
  vi.useRealTimers();
});

describe('writing Notes on Days', () => {
  it('labels each Day of the month with its full date', async () => {
    await renderPage(IndexPage);

    const labels = dayFieldLabels();
    expect(labels).toHaveLength(31);
    expect(labels[0]).toBe('Note for Tuesday, december 1, 2026');
    expect(labels).toContain(december9);
    expect(labels.at(-1)).toBe('Note for Thursday, december 31, 2026');
  });

  it('saves a Note to calendar:v1 after the debounce and shows it again after a reload', async () => {
    await renderPage(IndexPage);

    typeInto(dayField(december9), 'Dentist');
    typeInto(dayField(december9), 'Dentist 10:00');
    vi.advanceTimersByTime(300);
    expect(localStorage.getItem(NOTES_KEY)).toBeNull();

    vi.advanceTimersByTime(100);
    expect(storedNotes()).toEqual({ '2026-12-09': 'Dentist 10:00' });

    await renderPage(IndexPage);
    expect(dayField(december9).value).toBe('Dentist 10:00');
  });

  it('keeps the Notes of other Days when one is written', async () => {
    localStorage.setItem(
      NOTES_KEY,
      JSON.stringify({ '2026-11-20': 'Pay rent', '2026-12-03': 'Yoga' })
    );
    await renderPage(IndexPage);

    expect(dayField('Note for Thursday, december 3, 2026').value).toBe('Yoga');
    typeInto(dayField(december9), 'Dentist');
    vi.advanceTimersByTime(350);

    expect(storedNotes()).toEqual({
      '2026-11-20': 'Pay rent',
      '2026-12-03': 'Yoga',
      '2026-12-09': 'Dentist'
    });
  });

  it('removes the key of a Note that is cleared or left as whitespace', async () => {
    localStorage.setItem(
      NOTES_KEY,
      JSON.stringify({ '2026-12-03': 'Yoga', '2026-12-09': 'Dentist' })
    );
    await renderPage(IndexPage);

    typeInto(dayField(december9), '');
    typeInto(dayField('Note for Thursday, december 3, 2026'), '  \n ');
    vi.advanceTimersByTime(350);

    expect(storedNotes()).toEqual({});
  });

  it('reads corrupt storage as no Notes', async () => {
    localStorage.setItem(NOTES_KEY, '{not json');
    await renderPage(IndexPage);

    expect(metaLine()).toBe('No notes');
    expect(dayFields().every((field) => field.value === '')).toBe(true);
  });

  it('greys the Days of other months and offers no field to edit them', async () => {
    await renderPage(IndexPage);

    expect(dayNumerals().slice(0, 2)).toEqual(['30', '01']);
    expect(dayNumerals().slice(-4)).toEqual(['31', '01', '02', '03']);
    expect(dayFields()).toHaveLength(31);
    expect(dayFieldLabels().every((label) => label!.includes('december'))).toBe(
      true
    );
  });

  it('counts the Notes of the month and flashes Saved after a save', async () => {
    localStorage.setItem(
      NOTES_KEY,
      JSON.stringify({ '2026-11-20': 'Pay rent', '2026-12-03': 'Yoga' })
    );
    await renderPage(IndexPage);
    expect(metaLine()).toBe('1 note');

    typeInto(dayField(december9), 'Dentist');
    expect(metaLine()).toBe('1 note');

    vi.advanceTimersByTime(350);
    expect(metaLine()).toBe('2 notes Saved');

    vi.advanceTimersByTime(2000);
    expect(metaLine()).toBe('2 notes');
  });

  it('does not flash Saved when the browser blocks storage', async () => {
    const storage = Object.getOwnPropertyDescriptor(window, 'localStorage');
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get: () => {
        throw new DOMException('Storage is blocked', 'SecurityError');
      }
    });
    try {
      await renderPage(IndexPage);
      typeInto(dayField(december9), 'Dentist');
      vi.advanceTimersByTime(350);

      expect(metaLine()).toBe('1 note');
    } finally {
      if (storage) Object.defineProperty(window, 'localStorage', storage);
      else Reflect.deleteProperty(window, 'localStorage');
    }
  });

  it('saves a Note that failed to save when the page is left', async () => {
    await renderPage(IndexPage);
    const setItem = vi
      .spyOn(localStorage, 'setItem')
      .mockImplementationOnce(() => {
        throw new DOMException('Storage is full', 'QuotaExceededError');
      });
    typeInto(dayField(december9), 'Dentist');
    vi.advanceTimersByTime(350);
    setItem.mockRestore();
    expect(storedNotes()).toBeNull();

    window.dispatchEvent(new Event('pagehide'));

    expect(storedNotes()).toEqual({ '2026-12-09': 'Dentist' });
  });

  it('keeps every Note when the stored Notes turn unreadable before a save', async () => {
    localStorage.setItem(NOTES_KEY, JSON.stringify({ '2026-12-03': 'Yoga' }));
    await renderPage(IndexPage);

    localStorage.setItem(NOTES_KEY, 'not json');
    typeInto(dayField(december9), 'Dentist');
    vi.advanceTimersByTime(350);

    expect(storedNotes()).toEqual({
      '2026-12-03': 'Yoga',
      '2026-12-09': 'Dentist'
    });
  });

  it('counts no notes once the only Note is cleared', async () => {
    localStorage.setItem(
      NOTES_KEY,
      JSON.stringify({ '2026-12-09': 'Dentist' })
    );
    await renderPage(IndexPage);

    typeInto(dayField(december9), '');
    vi.advanceTimersByTime(350);

    expect(metaLine()).toBe('No notes Saved');
  });

  it('marks today as the current date', async () => {
    await renderPage(IndexPage);

    const current = dayFields().filter(
      (field) => field.getAttribute('aria-current') === 'date'
    );
    expect(current.map((field) => field.getAttribute('aria-label'))).toEqual([
      december9
    ]);
  });

  it('leaves the Day on Esc', async () => {
    await renderPage(IndexPage);
    const field = dayField(december9);

    field.focus();
    pressKey(field, 'Escape');

    expect(document.activeElement).not.toBe(field);
  });

  it('puts the cursor in the Note when the Day is clicked anywhere', async () => {
    await renderPage(IndexPage);
    const field = dayField(december9);

    field
      .closest('[data-day]')!
      .querySelector<HTMLElement>('[data-numeral]')!
      .click();

    expect(document.activeElement).toBe(field);
  });
});
