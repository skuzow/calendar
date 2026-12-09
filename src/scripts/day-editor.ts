import { dictionaryFor, type Locale } from '@/i18n';
import { fullDate, weekdayStamps } from '@/i18n/dates';
import {
  monthGrid,
  type CalendarDate,
  type Day,
  type YearMonth
} from '@/lib/month-grid';
import type { NoteStore } from '@/lib/note-store';

interface DayEditorOptions {
  locale: Locale;
  store: NoteStore;
  today: CalendarDate;
  grid: HTMLElement;
}

const required = <T extends Element>(selector: string, root: ParentNode) => {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`Calendar page is missing ${selector}`);
  return element;
};

const sameMonth = (a: YearMonth, b: YearMonth) =>
  a.year === b.year && a.month === b.month;

const mondayFirstIndex = ({ year, month, day }: CalendarDate) =>
  (new Date(Date.UTC(year, month - 1, day)).getUTCDay() + 6) % 7;

export const mountDayEditor = ({
  locale,
  store,
  today,
  grid
}: DayEditorOptions) => {
  const t = dictionaryFor(locale);
  const stamps = weekdayStamps(locale);
  const field = required<HTMLTextAreaElement>('[data-day-field]', document);
  const label = required<HTMLElement>('[data-day-field-label]', document);
  const list = required<HTMLElement>('[data-month-notes-list]', document);
  const empty = required<HTMLElement>('[data-no-month-notes]', document);
  const row = required<HTMLTemplateElement>(
    'template[data-month-note]',
    document
  );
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
        t.dayChoice(fullDate(locale, day.key), day.date.year, noted)
      );
    }
  };

  const noteRow = (day: Day) => {
    const item = row.content.firstElementChild!.cloneNode(true) as HTMLElement;
    required('[data-month-note-stamp]', item).textContent =
      `${String(day.number).padStart(2, '0')} ${stamps[mondayFirstIndex(day.date)]}`;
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
    label.textContent = fullDate(locale, selected.key);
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

  const show = (month: YearMonth, dayToSelect?: number) => {
    monthDays = monthGrid(month, today)
      .flat()
      .filter(({ inMonth }) => inMonth);
    const day =
      dayToSelect ??
      (selected ? selected.date.day : sameMonth(month, today) ? today.day : 1);
    selected = monthDays[Math.min(day, monthDays.length) - 1];
    renderField();
    noteChanged();
  };

  field.addEventListener('input', () => {
    if (!selected) return;
    store.write(selected.key, field.value);
    const twin = gridField(selected.key);
    if (twin) twin.value = field.value;
    noteChanged();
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
    typingKey: () =>
      document.activeElement === field ? selected?.key : undefined,
    synced: () => {
      if (document.activeElement !== field) renderField();
      noteChanged();
    }
  };
};
