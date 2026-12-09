import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  dayField,
  metaLine,
  NOTES_KEY,
  startOn,
  storedNotes,
  typeInto
} from '@/testing/days';
import { renderPage } from '@/testing/page';
import IndexPage from './index.astro';

const december3 = 'Notes for Thursday, december 3, 2026';
const december9 = 'Notes for Wednesday, december 9, 2026';

const writeFromAnotherTab = (notes: Record<string, string>) => {
  const newValue = JSON.stringify(notes);
  localStorage.setItem(NOTES_KEY, newValue);
  window.dispatchEvent(
    new StorageEvent('storage', {
      key: NOTES_KEY,
      newValue,
      storageArea: localStorage
    })
  );
};

beforeEach(() => {
  localStorage.clear();
  startOn(new Date(2026, 11, 9, 10, 0));
});

afterEach(() => {
  vi.useRealTimers();
});

describe('keeping open tabs in sync', () => {
  it('shows Notes written in another tab on the matching Days and in the count', async () => {
    localStorage.setItem(NOTES_KEY, JSON.stringify({ '2026-12-03': 'Yoga' }));
    await renderPage(IndexPage);

    writeFromAnotherTab({ '2026-12-09': 'Dentist', '2026-11-20': 'Pay rent' });

    expect(dayField(december3).value).toBe('');
    expect(dayField(december9).value).toBe('Dentist');
    expect(metaLine()).toBe('1 note');
  });

  it('keeps the typed text of the Day that has focus', async () => {
    await renderPage(IndexPage);

    typeInto(dayField(december9), 'Dentist 10');
    writeFromAnotherTab({ '2026-12-03': 'Yoga', '2026-12-09': 'Gym' });

    expect(dayField(december9).value).toBe('Dentist 10');
    expect(document.activeElement).toBe(dayField(december9));
    expect(dayField(december3).value).toBe('Yoga');
    expect(metaLine()).toBe('2 notes');

    vi.advanceTimersByTime(350);
    expect(storedNotes()).toEqual({
      '2026-12-03': 'Yoga',
      '2026-12-09': 'Dentist 10'
    });
  });
});
