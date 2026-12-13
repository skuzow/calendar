import type { Locale } from '@/i18n';
import { utcDate, type CalendarDate } from '@/lib/month-grid';

const mondayFirstWeek = [5, 6, 7, 8, 9, 10, 11];

const formatter = (locale: Locale, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' });

export const monthName = (locale: Locale, month: number) =>
  formatter(locale, { month: 'long' })
    .format(utcDate({ year: 2026, month, day: 1 }))
    .toLocaleLowerCase(locale);

export const shortMonthName = (locale: Locale, month: number) =>
  monthName(locale, month).slice(0, 3);

export const weekdayStamps = (locale: Locale) => {
  const weekday = formatter(locale, { weekday: 'short' });
  return mondayFirstWeek.map((day) =>
    weekday.format(utcDate({ year: 2026, month: 1, day })).replace(/\.$/, '')
  );
};

export const fullDate = (locale: Locale, date: CalendarDate) =>
  formatter(locale, { weekday: 'long', month: 'long', day: 'numeric' })
    .formatToParts(utcDate(date))
    .map(({ type, value }) =>
      type === 'month' ? value.toLocaleLowerCase(locale) : value
    )
    .join('');
