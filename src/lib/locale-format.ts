import type { Locale } from '@/i18n';
import type { CalendarDate, YearMonth } from './month-grid';

const MONDAY_JANUARY_5_1970 = Date.UTC(1970, 0, 5);
const DAY_MS = 86_400_000;

const utc = ({ year, month, day }: CalendarDate) =>
  new Date(Date.UTC(year, month - 1, day));

const lowercaseMonth = (
  locale: Locale,
  date: Date,
  options: Intl.DateTimeFormatOptions
) =>
  new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' })
    .formatToParts(date)
    .map(({ type, value }) =>
      type === 'month' ? value.toLocaleLowerCase(locale) : value
    )
    .join('');

export const monthName = ({ year, month }: YearMonth, locale: Locale) =>
  lowercaseMonth(locale, utc({ year, month, day: 1 }), { month: 'long' });

export const fullDate = (date: CalendarDate, locale: Locale) =>
  lowercaseMonth(locale, utc(date), {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

export const weekdayStamps = (locale: Locale) => {
  const format = new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    timeZone: 'UTC'
  });
  return Array.from({ length: 7 }, (_, offset) =>
    format.format(new Date(MONDAY_JANUARY_5_1970 + offset * DAY_MS))
  );
};
