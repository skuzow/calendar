import { dictionaryFor, type Locale } from '@/i18n';
import { fullDate, monthName } from '@/i18n/dates';
import {
  monthGrid,
  twoDigits,
  type CalendarDate,
  type Day,
  type YearMonth
} from '@/lib/month-grid';
import type { NoteStore } from '@/lib/note-store';
import { mountDayEditor } from './day-editor';
import { cloneTemplate, required } from './dom';

export const SAVED_FLASH_MS = 1600;

interface MonthViewOptions {
  locale: Locale;
  store: NoteStore;
  today: CalendarDate;
}

export const mountMonthView = ({ locale, store, today }: MonthViewOptions) => {
  const t = dictionaryFor(locale);
  const grid = required<HTMLElement>('[data-month-grid]');
  const template = required<HTMLTemplateElement>('template[data-day-cell]');
  const name = required<HTMLElement>('[data-month-name]');
  const year = required<HTMLElement>('[data-year]');
  const count = required<HTMLElement>('[data-note-count]');
  const saved = required<HTMLElement>('[data-saved]');
  const editor = mountDayEditor({ locale, store, today, grid });
  let shown: YearMonth = today;
  let savedFlash: ReturnType<typeof setTimeout> | undefined;

  const dayCell = (day: Day) => {
    const cell = cloneTemplate(template);
    cell.toggleAttribute('data-weekend', day.weekend);
    cell.toggleAttribute('data-outside', !day.inMonth);
    cell.toggleAttribute('data-today', day.today);
    required('[data-numeral]', cell).textContent = twoDigits(day.number);
    const field = required<HTMLTextAreaElement>('[data-note]', cell);
    const pick = required<HTMLButtonElement>('[data-pick]', cell);
    if (!day.inMonth) {
      field.remove();
      pick.remove();
      return cell;
    }
    pick.dataset.key = day.key;
    field.setAttribute(
      'aria-label',
      t.dayNote(fullDate(locale, day.date), day.date.year)
    );
    field.dataset.key = day.key;
    field.value = store.note(day.key);
    if (day.today) field.setAttribute('aria-current', 'date');
    return cell;
  };

  const renderCount = () => {
    count.textContent = t.noteCount(store.countIn(shown));
  };

  const show = (month: YearMonth, dayToSelect?: number) => {
    shown = month;
    for (const cell of grid.querySelectorAll('[data-day]')) cell.remove();
    grid.append(...monthGrid(month, today).flat().map(dayCell));
    name.textContent = monthName(locale, month.month);
    year.textContent = String(month.year);
    renderCount();
    editor.show(month, dayToSelect);
  };

  const focusedKey = () => {
    const focused = document.activeElement;
    return focused instanceof HTMLTextAreaElement && grid.contains(focused)
      ? focused.dataset.key
      : editor.typingKey();
  };

  const syncFromStorage = () => {
    const typing = focusedKey();
    const noteBeforeReload =
      typing === undefined ? undefined : store.note(typing);
    store.reload();
    const unchangedFocusedKey =
      typing !== undefined && store.note(typing) === noteBeforeReload
        ? typing
        : undefined;
    for (const field of grid.querySelectorAll<HTMLTextAreaElement>(
      'textarea[data-key]'
    ))
      if (field.dataset.key !== unchangedFocusedKey)
        field.value = store.note(field.dataset.key!);
    renderCount();
    editor.synced(unchangedFocusedKey);
  };

  const flashSaved = () => {
    saved.hidden = false;
    clearTimeout(savedFlash);
    savedFlash = setTimeout(() => {
      saved.hidden = true;
    }, SAVED_FLASH_MS);
  };

  grid.addEventListener('input', (event) => {
    const field = event.target;
    if (!(field instanceof HTMLTextAreaElement) || !field.dataset.key) return;
    store.write(field.dataset.key, field.value);
    editor.noteTyped(field.dataset.key, field.value);
  });

  grid.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    if (event.target instanceof HTMLTextAreaElement) return;
    const pick = event.target.closest<HTMLButtonElement>('button[data-pick]');
    if (pick?.dataset.key) {
      editor.select(pick.dataset.key);
      return;
    }
    event.target
      .closest('[data-day]')
      ?.querySelector<HTMLTextAreaElement>('[data-note]')
      ?.focus();
  });

  grid.addEventListener('focusout', (event) => {
    const field = event.target;
    if (field instanceof HTMLTextAreaElement && field.dataset.key)
      field.value = store.note(field.dataset.key);
  });

  grid.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && event.target instanceof HTMLTextAreaElement)
      event.target.blur();
  });

  store.onSave((saved) => {
    renderCount();
    if (saved) flashSaved();
  });

  return { show, shown: () => shown, syncFromStorage };
};
