import { createButton } from '@starwind-ui/runtime/button';
import { createSelect } from '@starwind-ui/runtime/select';
import {
  monthParam,
  type CalendarDate,
  type YearMonth
} from '@/lib/month-grid';
import type { Locale } from '@/i18n';
import { addMonths, sameMonth, yearChoices } from '@/lib/shown-month';
import { required } from './dom';
import { mountMonthPicker } from './month-picker';

interface MonthNavigationOptions {
  locale: Locale;
  today: CalendarDate;
  shownAtStart: YearMonth;
  show: (month: YearMonth, dayToSelect?: number) => void;
}

export const SHOWN_MONTH_WRITTEN = 'calendar:shown-month-written';

const writeAddress = (month: YearMonth) => {
  const address = new URL(window.location.href);
  address.searchParams.set('month', monthParam(month));
  window.history.replaceState(window.history.state, '', address);
  window.dispatchEvent(new Event(SHOWN_MONTH_WRITTEN));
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

const dialogOpen = () =>
  document.querySelector('[data-slot="dialog-content"][data-state="open"]') !==
  null;

export const mountMonthNavigation = ({
  locale,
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
  const picker = mountMonthPicker({
    locale,
    today,
    shown: () => shown,
    choose: (month) => moveTo(month, 1)
  });

  const display = (month: YearMonth, dayToSelect?: number) => {
    shown = month;
    show(month, dayToSelect);
    todayButton.setDisabled(sameMonth(month, today));
    listYears(yearList, yearChoices(today.year, month.year));
    monthSelect.setValue(String(month.month), { emit: false });
    yearSelect.setValue(String(month.year), { emit: false });
  };

  const moveTo = (month: YearMonth, dayToSelect?: number) => {
    picker.close();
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
    if (event.defaultPrevented || dialogOpen()) return;
    if (event.key === 'Escape') {
      picker.dismiss();
      return;
    }
    if (withModifier(event) || inField(event.target)) return;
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
