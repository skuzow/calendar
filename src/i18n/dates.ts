import type { Locale } from '@/i18n';

const mondayFirstWeek = [5, 6, 7, 8, 9, 10, 11];

const utcDate = (year: number, month: number, day: number) =>
  new Date(Date.UTC(year, month - 1, day));

const formatter = (locale: Locale, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' });

export const monthName = (locale: Locale, month: number) =>
  formatter(locale, { month: 'long' })
    .format(utcDate(2026, month, 1))
    .toLocaleLowerCase(locale);

export const weekdayStamps = (locale: Locale) => {
  const weekday = formatter(locale, { weekday: 'short' });
  return mondayFirstWeek.map((day) =>
    weekday.format(utcDate(2026, 1, day)).replace(/\.$/, '')
  );
};

export const fullDate = (locale: Locale, dayKey: string) => {
  const [year, month, day] = dayKey.split('-').map(Number);
  return formatter(locale, { weekday: 'long', month: 'long', day: 'numeric' })
    .formatToParts(utcDate(year!, month!, day!))
    .map(({ type, value }) =>
      type === 'month' ? value.toLocaleLowerCase(locale) : value
    )
    .join('');
};
