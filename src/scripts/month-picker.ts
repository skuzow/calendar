import { createButton } from '@starwind-ui/runtime/button';
import { dictionaryFor, type Locale } from '@/i18n';
import { monthName } from '@/i18n/dates';
import type { CalendarDate, YearMonth } from '@/lib/month-grid';
import { sameMonth, yearChoices } from '@/lib/shown-month';
import { required } from './dom';

interface MonthPickerOptions {
  locale: Locale;
  today: CalendarDate;
  shown: () => YearMonth;
  choose: (month: YearMonth) => void;
}

export const mountMonthPicker = ({
  locale,
  today,
  shown,
  choose
}: MonthPickerOptions) => {
  const t = dictionaryFor(locale);
  const toggle = required<HTMLButtonElement>('[data-month-picker-toggle]');
  const panel = required<HTMLElement>('[data-month-picker]');
  const browsedYearLabel = required<HTMLElement>('[data-browsed-year]', panel);
  const choices = [
    ...panel.querySelectorAll<HTMLButtonElement>('[data-month-choice]')
  ];
  const yearSteps = [
    ...panel.querySelectorAll<HTMLButtonElement>('[data-year-step]')
  ].map((step) => ({
    button: createButton(step),
    by: Number(step.dataset.yearStep)
  }));
  let browsed = today.year;

  const browse = (year: number) => {
    browsed = year;
    browsedYearLabel.textContent = String(year);
    const years = yearChoices(today.year, shown().year);
    for (const { button, by } of yearSteps)
      button.setDisabled(!years.includes(year + by));
    for (const choice of choices) {
      const month = { year, month: Number(choice.dataset.monthChoice) };
      choice.setAttribute(
        'aria-label',
        t.monthChoice(monthName(locale, month.month), year)
      );
      choice.setAttribute('aria-pressed', String(sameMonth(month, shown())));
      required<HTMLElement>('[data-todays-month]', choice).hidden = !sameMonth(
        month,
        today
      );
    }
  };

  const isOpen = () => !panel.hidden;

  const setOpen = (open: boolean) => {
    if (open) browse(shown().year);
    toggle.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
  };

  const dismiss = () => {
    if (!isOpen()) return;
    setOpen(false);
    toggle.focus();
  };

  const close = () => {
    const focusInside = panel.contains(document.activeElement);
    setOpen(false);
    if (focusInside) toggle.focus();
  };

  toggle.addEventListener('click', () => setOpen(!isOpen()));
  for (const { button, by } of yearSteps)
    button.root.addEventListener('click', () => browse(browsed + by));
  for (const choice of choices)
    choice.addEventListener('click', () =>
      choose({ year: browsed, month: Number(choice.dataset.monthChoice) })
    );

  return { close, dismiss };
};
