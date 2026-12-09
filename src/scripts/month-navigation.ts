import { createButton } from '@starwind-ui/runtime/button';
import { createSelect } from '@starwind-ui/runtime/select';
import type { CalendarDate, YearMonth } from '@/lib/month-grid';
import {
  addMonths,
  monthParam,
  sameMonth,
  yearChoices
} from '@/lib/shown-month';

interface MonthNavigationOptions {
  today: CalendarDate;
  shownAtStart: YearMonth;
  show: (month: YearMonth, dayToSelect?: number) => void;
}

const required = <T extends Element>(selector: string) => {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Calendar page is missing ${selector}`);
  return element;
};

const writeAddress = (month: YearMonth) => {
  const address = new URL(window.location.href);
  address.searchParams.set('month', monthParam(month));
  window.history.replaceState(window.history.state, '', address);
};

const yearOption = (model: HTMLElement, year: number) => {
  const option = model.cloneNode(true) as HTMLElement;
  option.dataset.value = String(year);
  option.querySelector('[data-sw-select-item-text]')!.textContent =
    String(year);
  return option;
};

const listYears = (list: HTMLElement, years: number[]) => {
  const options = [
    ...list.querySelectorAll<HTMLElement>('[data-sw-select-item]')
  ];
  const listed = options.map((option) => Number(option.dataset.value));
  if (listed.join() === years.join()) return;
  list.replaceChildren(...years.map((year) => yearOption(options[0]!, year)));
};

const keySteps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };

const withModifier = (event: KeyboardEvent) =>
  event.altKey || event.ctrlKey || event.metaKey;

const inField = (target: EventTarget | null) =>
  target instanceof Element &&
  target.closest(
    'input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="listbox"]'
  ) !== null;

export const mountMonthNavigation = ({
  today,
  shownAtStart,
  show
}: MonthNavigationOptions) => {
  const todayButton = createButton(
    required<HTMLButtonElement>('[data-month-navigation] [data-today]')
  );
  const yearList = required<HTMLElement>(
    '[data-year-select] [data-sw-select-list]'
  );
  const monthSelect = createSelect(required('[data-month-select]'));
  const yearSelect = createSelect(required('[data-year-select]'));
  let shown = shownAtStart;

  const display = (month: YearMonth, dayToSelect?: number) => {
    shown = month;
    show(month, dayToSelect);
    todayButton.setDisabled(sameMonth(month, today));
    listYears(yearList, yearChoices(today.year, month.year));
    monthSelect.setValue(String(month.month), { emit: false });
    yearSelect.setValue(String(month.year), { emit: false });
  };

  const moveTo = (month: YearMonth, dayToSelect?: number) => {
    display(month, dayToSelect);
    writeAddress(month);
  };

  const moveToToday = () => moveTo(today, today.day);

  for (const arrow of document.querySelectorAll<HTMLButtonElement>(
    '[data-month-navigation] [data-step]'
  ))
    arrow.addEventListener('click', () =>
      moveTo(addMonths(shown, Number(arrow.dataset.step)))
    );

  todayButton.root.addEventListener('click', moveToToday);

  document.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || withModifier(event) || inField(event.target))
      return;
    const step = keySteps[event.key];
    if (step !== undefined) moveTo(addMonths(shown, step));
    else if (event.key.toLowerCase() === 't') moveToToday();
  });

  monthSelect.subscribe('valueChange', ({ value }) => {
    if (value) moveTo({ year: shown.year, month: Number(value) });
  });
  yearSelect.subscribe('valueChange', ({ value }) => {
    if (value) moveTo({ year: Number(value), month: shown.month });
  });

  display(shownAtStart);
};
