import { dictionaryFor, type Locale } from '@/i18n';
import { fullDate, weekdayStamps } from '@/i18n/dates';
import {
  mondayFirstColumn,
  monthGrid,
  twoDigits,
  type CalendarDate,
  type Day,
  type YearMonth
} from '@/lib/month-grid';
import type { NoteStore } from '@/lib/note-store';
import { sameMonth } from '@/lib/shown-month';
import { cloneTemplate, required } from './dom';
import { showNote } from './note-field';

interface DayEditorOptions {
  locale: Locale;
  store: NoteStore;
  today: CalendarDate;
  grid: HTMLElement;
  siteDataCleared: () => void;
}

export const mountDayEditor = ({
  locale,
  store,
  today,
  grid,
  siteDataCleared
}: DayEditorOptions) => {
  const t = dictionaryFor(locale);
  const stamps = weekdayStamps(locale);
  const field = required<HTMLTextAreaElement>('[data-day-field]');
  const label = required<HTMLElement>('[data-day-field-label]');
  const list = required<HTMLElement>('[data-month-notes-list]');
  const empty = required<HTMLElement>('[data-no-month-notes]');
  const row = required<HTMLTemplateElement>('template[data-month-note]');
  let monthDays: Day[] = [];
  let selected: Day | undefined;

  const dayButtons = () => [
    ...grid.querySelectorAll<HTMLButtonElement>('button[data-pick]')
  ];

  const gridField = (key: string) =>
    grid.querySelector<HTMLTextAreaElement>(`textarea[data-key="${key}"]`);

  const renderDays = () => {
    for (const button of dayButtons()) {
      const day = monthDays.find(({ key }) => key === button.dataset.key);
      if (!day) continue;
      const noted = store.note(day.key) !== '';
      button.closest('[data-day]')?.toggleAttribute('data-noted', noted);
      button
        .closest('[data-day]')
        ?.toggleAttribute('data-selected', day === selected);
      button.setAttribute('aria-pressed', String(day === selected));
      button.setAttribute(
        'aria-label',
        t.dayChoice(fullDate(locale, day.date), day.date.year, noted)
      );
    }
  };

  const noteRow = (day: Day) => {
    const item = cloneTemplate(row);
    required('[data-month-note-stamp]', item).textContent =
      `${twoDigits(day.number)} ${stamps[mondayFirstColumn(day.date)]}`;
    required('[data-month-note-text]', item).textContent = store.note(day.key);
    required<HTMLButtonElement>('button', item).dataset.key = day.key;
    return item;
  };

  const renderList = () => {
    const noted = monthDays.filter(({ key }) => store.note(key) !== '');
    list.replaceChildren(...noted.map(noteRow));
    list.hidden = noted.length === 0;
    empty.hidden = noted.length > 0;
  };

  const renderField = () => {
    if (!selected) return;
    label.textContent = fullDate(locale, selected.date);
    field.dataset.key = selected.key;
    field.value = store.note(selected.key);
  };

  const select = (key: string) => {
    selected = monthDays.find((day) => day.key === key) ?? selected;
    renderField();
    renderDays();
  };

  const noteChanged = () => {
    renderDays();
    renderList();
  };

  const showStoredNote = () => {
    if (selected) showNote(field, store.note(selected.key));
  };

  const openingDay = (month: YearMonth) =>
    sameMonth(month, today) ? today.day : 1;

  const show = (month: YearMonth, dayToSelect?: number) => {
    monthDays = monthGrid(month, today)
      .flat()
      .filter(({ inMonth }) => inMonth);
    const day = dayToSelect ?? selected?.date.day ?? openingDay(month);
    selected = monthDays[Math.min(day, monthDays.length) - 1];
    renderField();
    noteChanged();
  };

  const copyIntoGrid = (key: string) => {
    const dayInGrid = gridField(key);
    if (dayInGrid) dayInGrid.value = field.value;
  };

  field.addEventListener('input', () => {
    if (!selected) return;
    const cleared = store.write(selected.key, field.value);
    copyIntoGrid(selected.key);
    noteChanged();
    if (cleared) siteDataCleared();
  });

  field.addEventListener('blur', () => {
    renderField();
    if (selected) copyIntoGrid(selected.key);
  });

  list.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const key =
      event.target.closest<HTMLElement>('button[data-key]')?.dataset.key;
    if (key) select(key);
  });

  return {
    show,
    select,
    noteTyped: (key: string, text: string) => {
      if (selected?.key === key) field.value = text;
      noteChanged();
    },
    showStoredNote,
    synced: () => {
      showStoredNote();
      noteChanged();
    }
  };
};
