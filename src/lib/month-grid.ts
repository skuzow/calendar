export interface YearMonth {
  year: number;
  month: number;
}

export interface CalendarDate extends YearMonth {
  day: number;
}

export interface Day {
  key: string;
  date: CalendarDate;
  number: number;
  inMonth: boolean;
  weekend: boolean;
  today: boolean;
}

const DAYS_IN_WEEK = 7;

const pad = (value: number, width: number) =>
  String(value).padStart(width, '0');

export const dayKey = ({ year, month, day }: CalendarDate) =>
  `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`;

export const monthKeyPrefix = ({ year, month }: YearMonth) =>
  `${pad(year, 4)}-${pad(month, 2)}-`;

const utcDate = ({ year, month, day }: CalendarDate) =>
  new Date(Date.UTC(year, month - 1, day));

const calendarDateOf = (date: Date): CalendarDate => ({
  year: date.getUTCFullYear(),
  month: date.getUTCMonth() + 1,
  day: date.getUTCDate()
});

const daysInMonth = ({ year, month }: YearMonth) =>
  utcDate({ year, month: month + 1, day: 0 }).getUTCDate();

const mondayFirstColumn = (date: Date) => (date.getUTCDay() + 6) % 7;

export const monthGrid = (shown: YearMonth, today: CalendarDate): Day[][] => {
  const first = utcDate({ ...shown, day: 1 });
  const leading = mondayFirstColumn(first);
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
