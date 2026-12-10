import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  clearSiteDataFromAnotherTab,
  dayField,
  deliverClearEvent,
  deliverRemovalEvent,
  metaLine,
  NOTES_KEY,
  removeNotesFromAnotherTab,
  startOn,
  storedNotes,
  typeInto,
  writeFromAnotherTab
} from '@/testing/days';
import { renderPage } from '@/testing/page';
import { dayEditor } from '@/testing/phone';
import IndexPage from './index.astro';

const december3 = 'Note for Thursday, december 3, 2026';
const december9 = 'Note for Wednesday, december 9, 2026';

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

  it('saves over a Day with focus only once its text is edited', async () => {
    localStorage.setItem(
      NOTES_KEY,
      JSON.stringify({ '2026-12-09': 'Dentist' })
    );
    await renderPage(IndexPage);

    dayField(december9).focus();
    writeFromAnotherTab({ '2026-12-09': 'Gym' });
    typeInto(dayField(december3), 'Yoga');
    dayField(december9).focus();
    vi.advanceTimersByTime(350);

    expect(storedNotes()).toEqual({
      '2026-12-03': 'Yoga',
      '2026-12-09': 'Gym'
    });
  });

  it('keeps an unsaved Note after focus moves on', async () => {
    await renderPage(IndexPage);

    typeInto(dayField(december9), 'Dentist');
    dayField(december9).blur();
    writeFromAnotherTab({ '2026-12-03': 'Yoga' });

    expect(dayField(december9).value).toBe('Dentist');
    vi.advanceTimersByTime(350);
    expect(storedNotes()).toEqual({
      '2026-12-03': 'Yoga',
      '2026-12-09': 'Dentist'
    });
  });

  it('keeps a deletion that is not saved yet', async () => {
    localStorage.setItem(
      NOTES_KEY,
      JSON.stringify({ '2026-12-09': 'Dentist' })
    );
    await renderPage(IndexPage);

    typeInto(dayField(december9), '');
    dayField(december9).blur();
    writeFromAnotherTab({ '2026-12-03': 'Yoga', '2026-12-09': 'Dentist' });
    vi.advanceTimersByTime(350);

    expect(storedNotes()).toEqual({ '2026-12-03': 'Yoga' });
  });

  it('saves against Notes another tab wrote before the storage event arrives', async () => {
    await renderPage(IndexPage);

    localStorage.setItem(NOTES_KEY, JSON.stringify({ '2026-12-03': 'Yoga' }));
    typeInto(dayField(december9), 'Dentist');
    vi.advanceTimersByTime(350);

    expect(storedNotes()).toEqual({
      '2026-12-03': 'Yoga',
      '2026-12-09': 'Dentist'
    });
  });

  it('shows the newer Note in a Day with focus and nothing unsaved', async () => {
    localStorage.setItem(
      NOTES_KEY,
      JSON.stringify({ '2026-12-09': 'Dentist' })
    );
    await renderPage(IndexPage);

    dayField(december9).focus();
    writeFromAnotherTab({ '2026-12-09': 'Gym' });

    expect(dayField(december9).value).toBe('Gym');
    expect(document.activeElement).toBe(dayField(december9));
  });

  it('shows the newer Note over saved typing in a Day that keeps focus', async () => {
    await renderPage(IndexPage);

    typeInto(dayField(december9), 'Dentist 10');
    vi.advanceTimersByTime(350);
    writeFromAnotherTab({ '2026-12-09': 'Gym' });

    expect(dayField(december9).value).toBe('Gym');
    expect(document.activeElement).toBe(dayField(december9));
  });

  it('shows a Note another tab wrote that a save merged in before the storage event', async () => {
    localStorage.setItem(
      NOTES_KEY,
      JSON.stringify({ '2026-12-09': 'Dentist' })
    );
    await renderPage(IndexPage);

    typeInto(dayField(december3), 'Yoga');
    dayField(december9).focus();
    localStorage.setItem(NOTES_KEY, JSON.stringify({ '2026-12-09': 'Gym' }));
    vi.advanceTimersByTime(350);

    expect(dayField(december9).value).toBe('Gym');
    expect(document.activeElement).toBe(dayField(december9));

    writeFromAnotherTab({ '2026-12-03': 'Yoga', '2026-12-09': 'Gym' });

    expect(dayField(december9).value).toBe('Gym');
    expect(document.activeElement).toBe(dayField(december9));
  });

  it('does not bring back a Note another tab deleted while its Day had focus', async () => {
    localStorage.setItem(
      NOTES_KEY,
      JSON.stringify({ '2026-12-09': 'Dentist' })
    );
    await renderPage(IndexPage);

    dayField(december9).focus();
    writeFromAnotherTab({});
    typeInto(dayField(december9), `${dayField(december9).value}Gym`);
    vi.advanceTimersByTime(350);

    expect(storedNotes()).toEqual({ '2026-12-09': 'Gym' });
  });

  it('does not bring back Notes after another tab clears site data', async () => {
    localStorage.setItem(NOTES_KEY, JSON.stringify({ '2026-12-03': 'Yoga' }));
    await renderPage(IndexPage);

    typeInto(dayField(december9), 'Dentist');
    clearSiteDataFromAnotherTab();
    vi.advanceTimersByTime(350);
    window.dispatchEvent(new Event('pagehide'));

    expect(storedNotes()).toBeNull();
    expect(dayField(december9).value).toBe('');
  });

  it('does not bring back Notes cleared before any storage event arrives', async () => {
    localStorage.setItem(NOTES_KEY, JSON.stringify({ '2026-12-03': 'Yoga' }));
    await renderPage(IndexPage);

    typeInto(dayField(december9), 'Dentist');
    localStorage.clear();
    vi.advanceTimersByTime(350);
    window.dispatchEvent(new Event('pagehide'));

    expect(storedNotes()).toBeNull();
    expect(dayField(december3).value).toBe('');
    expect(metaLine()).toBe('No notes');
  });

  it('does not save Notes typed before another tab cleared site data in a tab that saved none', async () => {
    await renderPage(IndexPage);

    typeInto(dayField(december9), 'Dentist');
    clearSiteDataFromAnotherTab();
    vi.advanceTimersByTime(350);
    window.dispatchEvent(new Event('pagehide'));

    expect(storedNotes()).toBeNull();
    expect(dayField(december9).value).toBe('');
  });

  it('keeps a Note typed after site data is cleared', async () => {
    localStorage.setItem(NOTES_KEY, JSON.stringify({ '2026-12-03': 'Yoga' }));
    await renderPage(IndexPage);

    typeInto(dayField(december9), 'Dentist');
    localStorage.clear();
    typeInto(dayField(december3), 'Gym');
    clearSiteDataFromAnotherTab();
    vi.advanceTimersByTime(350);

    expect(storedNotes()).toEqual({ '2026-12-03': 'Gym' });
    expect(dayField(december9).value).toBe('');
  });

  it('clears the other Days as soon as a Note is typed after site data is cleared', async () => {
    localStorage.setItem(NOTES_KEY, JSON.stringify({ '2026-12-03': 'Yoga' }));
    await renderPage(IndexPage);

    localStorage.clear();
    typeInto(dayField(december9), 'Dentist');

    expect(dayField(december3).value).toBe('');
    expect(dayField(december9).value).toBe('Dentist');
    expect(metaLine()).toBe('1 note');
  });

  it('clears the other Days as soon as a Note is typed in the Day editor after site data is cleared', async () => {
    localStorage.setItem(NOTES_KEY, JSON.stringify({ '2026-12-03': 'Yoga' }));
    await renderPage(IndexPage);

    localStorage.clear();
    typeInto(dayEditor(), 'Dentist');

    expect(dayField(december3).value).toBe('');
    expect(dayField(december9).value).toBe('Dentist');
    expect(metaLine()).toBe('1 note');
  });

  it('keeps only the new text when a cleared Note is edited before the storage event arrives', async () => {
    localStorage.setItem(NOTES_KEY, JSON.stringify({ '2026-12-03': 'Yoga' }));
    await renderPage(IndexPage);

    localStorage.clear();
    typeInto(dayField(december3), 'Yo at 9ga');
    clearSiteDataFromAnotherTab();
    vi.advanceTimersByTime(350);

    expect(storedNotes()).toEqual({ '2026-12-03': ' at 9' });
    expect(dayField(december3).value).toBe(' at 9');
  });

  it('keeps only the new text when a cleared Note is edited in the Day editor before the storage event arrives', async () => {
    localStorage.setItem(NOTES_KEY, JSON.stringify({ '2026-12-09': 'Gym' }));
    await renderPage(IndexPage);

    localStorage.clear();
    typeInto(dayEditor(), 'Gym at 7');
    clearSiteDataFromAnotherTab();
    vi.advanceTimersByTime(350);

    expect(storedNotes()).toEqual({ '2026-12-09': ' at 7' });
    expect(dayEditor().value).toBe(' at 7');
  });

  it('does not save Notes typed before a clear that follows another tab removing the Notes', async () => {
    localStorage.setItem(NOTES_KEY, JSON.stringify({ '2026-12-03': 'Yoga' }));
    await renderPage(IndexPage);

    removeNotesFromAnotherTab();
    typeInto(dayField(december9), 'Dentist');
    clearSiteDataFromAnotherTab();
    vi.advanceTimersByTime(350);

    expect(storedNotes()).toBeNull();
    expect(dayField(december9).value).toBe('');
  });

  it('does not save Notes typed after a removal is noticed once a later clear arrives', async () => {
    localStorage.setItem(NOTES_KEY, JSON.stringify({ '2026-12-03': 'Yoga' }));
    await renderPage(IndexPage);

    localStorage.removeItem(NOTES_KEY);
    typeInto(dayField(december9), 'Gym');
    removeNotesFromAnotherTab();
    typeInto(dayField(december9), 'Dentist');
    clearSiteDataFromAnotherTab();
    vi.advanceTimersByTime(350);

    expect(storedNotes()).toBeNull();
    expect(dayField(december9).value).toBe('');
  });

  it('keeps a whole emoji typed over a cleared emoji Note before the storage event arrives', async () => {
    localStorage.setItem(NOTES_KEY, JSON.stringify({ '2026-12-03': '😀' }));
    await renderPage(IndexPage);

    localStorage.clear();
    typeInto(dayField(december3), '😁');
    deliverClearEvent();
    vi.advanceTimersByTime(350);

    expect(storedNotes()).toEqual({ '2026-12-03': '😁' });
  });

  it('keeps a Note typed after a second clear when that clear event arrives late', async () => {
    localStorage.setItem(NOTES_KEY, JSON.stringify({ '2026-12-03': 'Yoga' }));
    await renderPage(IndexPage);

    localStorage.clear();
    typeInto(dayField(december9), 'Gym');
    vi.advanceTimersByTime(350);
    localStorage.clear();
    deliverClearEvent();
    typeInto(dayField(december3), 'Dentist');
    deliverClearEvent();
    vi.advanceTimersByTime(350);

    expect(storedNotes()).toEqual({ '2026-12-03': 'Dentist' });
    expect(dayField(december3).value).toBe('Dentist');
    expect(dayField(december9).value).toBe('');
  });

  it('keeps a Note typed after a second removal when that removal event arrives late', async () => {
    localStorage.setItem(NOTES_KEY, JSON.stringify({ '2026-12-03': 'Yoga' }));
    await renderPage(IndexPage);

    localStorage.removeItem(NOTES_KEY);
    typeInto(dayField(december9), 'Gym');
    vi.advanceTimersByTime(350);
    localStorage.removeItem(NOTES_KEY);
    deliverRemovalEvent();
    typeInto(dayField(december3), 'Dentist');
    deliverRemovalEvent();
    vi.advanceTimersByTime(350);

    expect(storedNotes()).toEqual({ '2026-12-03': 'Dentist' });
    expect(dayField(december9).value).toBe('');
  });

  it('keeps unsaved Notes when storage cannot be read', async () => {
    localStorage.setItem(NOTES_KEY, JSON.stringify({ '2026-12-03': 'Yoga' }));
    await renderPage(IndexPage);
    const getItem = vi.spyOn(localStorage, 'getItem').mockImplementation(() => {
      throw new DOMException('Storage is blocked', 'SecurityError');
    });

    typeInto(dayField(december9), 'Dentist');
    window.dispatchEvent(
      new StorageEvent('storage', { key: null, storageArea: localStorage })
    );
    vi.advanceTimersByTime(350);
    getItem.mockRestore();

    expect(storedNotes()).toEqual({
      '2026-12-03': 'Yoga',
      '2026-12-09': 'Dentist'
    });
    expect(metaLine()).toBe('2 notes Saved');
  });
});
