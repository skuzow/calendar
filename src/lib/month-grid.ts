export interface YearMonth {
  year: number;
  month: number;
}

export interface CalendarDate extends YearMonth {
  day: number;
}

export type DayKey = `${number}-${number}-${number}`;

export interface Day {
  key: DayKey;
  date: CalendarDate;
  number: number;
  inMonth: boolean;
  weekend: boolean;
  today: boolean;
}

const DAYS_IN_WEEK = 7;

const pad = (value: number, width: number) =>
  String(value).padStart(width, '0');

export const twoDigits = (value: number) => pad(value, 2);

export const monthParam = ({ year, month }: YearMonth) =>
  `${pad(year, 4)}-${twoDigits(month)}`;

export const dayKey = (date: CalendarDate): DayKey =>
  `${monthParam(date)}-${twoDigits(date.day)}` as DayKey;

export const monthKeyPrefix = (month: YearMonth) => `${monthParam(month)}-`;

export const utcDate = ({ year, month, day }: CalendarDate) =>
  new Date(Date.UTC(year, month - 1, day));

export const localDate = (now: Date): CalendarDate => ({
  year: now.getFullYear(),
  month: now.getMonth() + 1,
  day: now.getDate()
});

const calendarDateOf = (date: Date): CalendarDate => ({
  year: date.getUTCFullYear(),
  month: date.getUTCMonth() + 1,
  day: date.getUTCDate()
});

const daysInMonth = ({ year, month }: YearMonth) =>
  utcDate({ year, month: month + 1, day: 0 }).getUTCDate();

export const mondayFirstColumn = (date: CalendarDate) =>
  (utcDate(date).getUTCDay() + 6) % 7;

export const monthGrid = (shown: YearMonth, today: CalendarDate): Day[][] => {
  const leading = mondayFirstColumn({ ...shown, day: 1 });
  const weekCount = Math.ceil((leading + daysInMonth(shown)) / DAYS_IN_WEEK);
  const todayKey = dayKey(today);

  return Array.from({ length: weekCount }, (_, week) =>
    Array.from({ length: DAYS_IN_WEEK }, (_, column) => {
      const date = calendarDateOf(
        utcDate({ ...shown, day: 1 - leading + week * DAYS_IN_WEEK + column })
      );
      const key = dayKey(date);
      return {
        key,
        date,
        number: date.day,
        inMonth: date.year === shown.year && date.month === shown.month,
        weekend: column >= 5,
        today: key === todayKey
      };
    })
  );
};
