import { dictionaryFor, type Locale } from '@/i18n';
import { fullDate, monthName } from '@/i18n/dates';
import {
  monthGrid,
  type CalendarDate,
  type Day,
  type YearMonth
} from '@/lib/month-grid';
import type { NoteStore } from '@/lib/note-store';
import { mountDayEditor } from './day-editor';

export const SAVED_FLASH_MS = 1600;

interface MonthViewOptions {
  locale: Locale;
  store: NoteStore;
  today: CalendarDate;
}

const required = <T extends Element>(selector: string, root: ParentNode) => {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`Calendar page is missing ${selector}`);
  return element;
};

export const mountMonthView = ({ locale, store, today }: MonthViewOptions) => {
  const t = dictionaryFor(locale);
  const grid = required<HTMLElement>('[data-month-grid]', document);
  const template = required<HTMLTemplateElement>(
    'template[data-day-cell]',
    document
  );
  const name = required<HTMLElement>('[data-month-name]', document);
  const year = required<HTMLElement>('[data-year]', document);
  const count = required<HTMLElement>('[data-note-count]', document);
  const saved = required<HTMLElement>('[data-saved]', document);
  const editor = mountDayEditor({ locale, store, today, grid });
  let shown: YearMonth = today;
  let savedFlash: ReturnType<typeof setTimeout> | undefined;

  const dayCell = (day: Day) => {
    const cell = template.content.firstElementChild!.cloneNode(
      true
    ) as HTMLElement;
    cell.toggleAttribute('data-weekend', day.weekend);
    cell.toggleAttribute('data-outside', !day.inMonth);
    cell.toggleAttribute('data-today', day.today);
    required('[data-numeral]', cell).textContent = String(day.number).padStart(
      2,
      '0'
    );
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
      t.dayNotes(fullDate(locale, day.key), day.date.year)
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
    store.reload(typing);
    for (const field of grid.querySelectorAll<HTMLTextAreaElement>(
      'textarea[data-key]'
    ))
      if (field.dataset.key !== typing)
        field.value = store.note(field.dataset.key!);
    renderCount();
    editor.synced();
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

  grid.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && event.target instanceof HTMLTextAreaElement)
      event.target.blur();
  });

  store.onSave(() => {
    renderCount();
    flashSaved();
  });

  return { show, shown: () => shown, syncFromStorage };
};
