import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  metaLine,
  NOTES_KEY,
  startOn,
  storedNotes,
  typeInto,
  writeFromAnotherTab
} from '@/testing/days';
import { renderPage } from '@/testing/page';
import {
  atPhoneWidth,
  dayButton,
  dayButtons,
  dayEditor,
  dayEditorLabel,
  daysWithDot,
  monthNotesList,
  monthNotesRow,
  monthNotesRows,
  phoneControls,
  selectedDays
} from '@/testing/phone';
import IndexPage from './index.astro';
import SpanishPage from './es/index.astro';

const isSwitchSegment = (control: HTMLElement) =>
  control.closest('[data-language-switch], [data-theme-switch]') !== null;

const december3 = 'Thursday, december 3, 2026';
const december9 = 'Wednesday, december 9, 2026';

const withNotes = (notes: Record<string, string>) =>
  localStorage.setItem(NOTES_KEY, JSON.stringify(notes));

beforeEach(() => {
  localStorage.clear();
  startOn(new Date(2026, 11, 9, 10, 0));
  atPhoneWidth();
});

afterEach(() => {
  vi.useRealTimers();
  window.history.replaceState(null, '', '/');
});

describe('the phone layout', () => {
  it('offers one Day button per Day of the month and selects today', async () => {
    await renderPage(IndexPage);

    expect(dayButtons()).toHaveLength(31);
    expect(selectedDays()).toEqual([december9]);
    expect(dayEditorLabel()).toBe('Wednesday, december 9');
  });

  it('selects a tapped Day and saves what is typed in the Field as its Note', async () => {
    await renderPage(IndexPage);

    dayButton(december3).click();
    expect(selectedDays()).toEqual([december3]);
    expect(dayEditorLabel()).toBe('Thursday, december 3');

    typeInto(dayEditor(), 'Yoga 19:00');
    vi.advanceTimersByTime(350);

    expect(storedNotes()).toEqual({ '2026-12-03': 'Yoga 19:00' });
    expect(metaLine()).toBe('1 note Saved');
  });

  it('shows the Note of the selected Day in the Field', async () => {
    withNotes({ '2026-12-03': 'Yoga' });
    await renderPage(IndexPage);
    expect(dayEditor().value).toBe('');

    dayButton(`${december3}, with a note`).click();

    expect(dayEditor().value).toBe('Yoga');
  });

  it('labels the Field with the full date on /es/', async () => {
    window.history.replaceState(null, '', '/es/');
    await renderPage(SpanishPage);

    expect(dayEditorLabel()).toBe('miércoles, 9 de diciembre');
    dayButton('jueves, 3 de diciembre de 2026').click();
    expect(dayEditorLabel()).toBe('jueves, 3 de diciembre');
  });

  it('dots the Days that hold a Note', async () => {
    withNotes({
      '2026-11-30': 'Other month',
      '2026-12-03': 'Yoga',
      '2026-12-24': 'Trip'
    });
    await renderPage(IndexPage);
    expect(daysWithDot()).toEqual(['03', '24']);

    typeInto(dayEditor(), 'Dentist');
    expect(daysWithDot()).toEqual(['03', '09', '24']);

    dayButton(`${december3}, with a note`).click();
    typeInto(dayEditor(), ' ');
    expect(daysWithDot()).toEqual(['09', '24']);
  });

  it('lists the Notes of the month under the Field', async () => {
    withNotes({
      '2026-11-20': 'Pay rent',
      '2026-12-24': 'Trip',
      '2026-12-03': 'Yoga'
    });
    await renderPage(IndexPage);

    expect(monthNotesRows()).toEqual(['03 Thu Yoga', '24 Thu Trip']);

    typeInto(dayEditor(), 'Dentist');
    expect(monthNotesRows()).toEqual([
      '03 Thu Yoga',
      '09 Wed Dentist',
      '24 Thu Trip'
    ]);
  });

  it('selects a Day from its row in the list', async () => {
    withNotes({ '2026-12-24': 'Trip' });
    await renderPage(IndexPage);

    monthNotesRow('Trip').click();

    expect(selectedDays()).toEqual([
      'Thursday, december 24, 2026, with a note'
    ]);
    expect(dayEditor().value).toBe('Trip');
  });

  it('says how to write a Note while the month has none', async () => {
    await renderPage(IndexPage);

    expect(monthNotesRows()).toEqual([]);
    expect(monthNotesList().textContent).toContain('Tap a day to write.');
  });

  it('writes a Note typed in the Field into its Day for wider screens', async () => {
    await renderPage(IndexPage);

    typeInto(dayEditor(), 'Dentist');

    expect(
      document.querySelector<HTMLTextAreaElement>(
        'textarea[data-key="2026-12-09"]'
      )!.value
    ).toBe('Dentist');
  });

  it('shows Notes written in another tab on the dots, the list and the Field', async () => {
    await renderPage(IndexPage);

    writeFromAnotherTab({ '2026-12-03': 'Yoga', '2026-12-09': 'Dentist' });

    expect(daysWithDot()).toEqual(['03', '09']);
    expect(monthNotesRows()).toEqual(['03 Thu Yoga', '09 Wed Dentist']);
    expect(dayEditor().value).toBe('Dentist');
  });

  it('keeps what is being typed in the Field when another tab writes', async () => {
    await renderPage(IndexPage);

    typeInto(dayEditor(), 'Dentist 10:00');
    writeFromAnotherTab({ '2026-12-03': 'Yoga', '2026-12-09': 'Dentist' });

    expect(dayEditor().value).toBe('Dentist 10:00');
    expect(monthNotesRows()).toEqual(['03 Thu Yoga', '09 Wed Dentist 10:00']);
  });

  it('shows the newer Note in the Field with focus and in the Day for wider screens', async () => {
    withNotes({ '2026-12-09': 'Dentist' });
    await renderPage(IndexPage);

    dayEditor().focus();
    writeFromAnotherTab({ '2026-12-09': 'Gym' });

    expect(dayEditor().value).toBe('Gym');
    expect(
      document.querySelector<HTMLTextAreaElement>(
        'textarea[data-key="2026-12-09"]'
      )!.value
    ).toBe('Gym');
  });

  it('shows a Note another tab wrote that a save merged in before the storage event', async () => {
    withNotes({ '2026-12-09': 'Dentist' });
    await renderPage(IndexPage);

    dayButton(december3).click();
    typeInto(dayEditor(), 'Yoga');
    dayButton(`${december9}, with a note`).click();
    dayEditor().focus();
    withNotes({ '2026-12-09': 'Gym' });
    vi.advanceTimersByTime(350);

    expect(dayEditor().value).toBe('Gym');
    expect(document.activeElement).toBe(dayEditor());

    writeFromAnotherTab({ '2026-12-03': 'Yoga', '2026-12-09': 'Gym' });

    expect(dayEditor().value).toBe('Gym');
    expect(document.activeElement).toBe(dayEditor());
  });

  it('keeps focus on a row of the list while a Note saves', async () => {
    await renderPage(IndexPage);

    typeInto(dayEditor(), 'Dentist');
    monthNotesRow('Dentist').focus();
    vi.advanceTimersByTime(350);

    expect(document.activeElement).toBe(monthNotesRow('Dentist'));
  });

  it('does not bring back a Note another tab deleted while the Field had focus', async () => {
    withNotes({ '2026-12-09': 'Dentist' });
    await renderPage(IndexPage);

    dayEditor().focus();
    writeFromAnotherTab({});
    typeInto(dayEditor(), `${dayEditor().value}Gym`);
    vi.advanceTimersByTime(350);

    expect(storedNotes()).toEqual({ '2026-12-09': 'Gym' });
  });

  it('follows the Shown Month with the selection, the Field and the list', async () => {
    withNotes({ '2026-12-24': 'Trip', '2027-01-15': 'Ski' });
    await renderPage(IndexPage);
    dayButton(december3).click();

    document.querySelector<HTMLButtonElement>('[data-step="1"]')!.click();

    expect(selectedDays()).toEqual(['Sunday, january 3, 2027']);
    expect(dayEditorLabel()).toBe('Sunday, january 3');
    expect(monthNotesRows()).toEqual(['15 Fri Ski']);
    expect(daysWithDot()).toEqual(['15']);

    typeInto(dayEditor(), 'Gym');
    vi.advanceTimersByTime(350);
    expect(storedNotes()).toEqual({
      '2026-12-24': 'Trip',
      '2027-01-03': 'Gym',
      '2027-01-15': 'Ski'
    });

    document.querySelector<HTMLButtonElement>('[data-step="-1"]')!.click();

    expect(selectedDays()).toEqual([december3]);
    expect(monthNotesRows()).toEqual(['24 Thu Trip']);
  });

  it.each([
    [
      'the Today button',
      () => document.querySelector<HTMLButtonElement>('[data-today]')!.click()
    ],
    [
      'T',
      () =>
        document.body.dispatchEvent(
          new KeyboardEvent('keydown', { key: 't', bubbles: true })
        )
    ]
  ])('selects today when %s goes back to it', async (_, goToToday) => {
    await renderPage(IndexPage);
    document.querySelector<HTMLButtonElement>('[data-step="1"]')!.click();
    dayButton('Sunday, january 3, 2027').click();

    goToToday();

    expect(selectedDays()).toEqual([december9]);
    expect(dayEditorLabel()).toBe('Wednesday, december 9');
  });

  it('gives every control a 44px touch target', async () => {
    await renderPage(IndexPage);

    const controls = phoneControls().filter(
      (control) => !isSwitchSegment(control)
    );
    expect(controls.length).toBeGreaterThan(31);
    expect(
      controls
        .filter((control) => !control.classList.contains('touch-target'))
        .map((control) => control.outerHTML.slice(0, 80))
    ).toEqual([]);
  });

  it('keeps the desktop look on the language and theme switches, with a 44px touch height', async () => {
    await renderPage(IndexPage);

    const segments = phoneControls().filter(isSwitchSegment);
    expect(segments).toHaveLength(4);
    expect(
      segments.map((segment) => ({
        touchTarget: segment.classList.contains('touch-target'),
        touchHeight: segment.classList.contains('touch-height')
      }))
    ).toEqual(Array(4).fill({ touchTarget: false, touchHeight: true }));
  });

  it('sets the Field text at 16px so iOS does not zoom', async () => {
    await renderPage(IndexPage);

    expect(dayEditor().classList).toContain('text-base/[1.5]');
  });

  it('puts the language and theme switches at the end of the page', async () => {
    await renderPage(IndexPage);

    const switches = document.querySelector('[data-theme-switch]')!;
    const list = monthNotesList();
    expect(
      list.compareDocumentPosition(switches) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(phoneControls().at(-1)!.closest('[data-theme-switch]')).toBe(
      switches
    );
  });
});
