import type { YearMonth } from '@/lib/month-grid';

const monthParamPattern = /^([1-9]\d{3})-(0[1-9]|1[0-2])$/;

export const YEARS_AROUND_TODAY = 10;

export const parseMonthParam = (
  value: string | null
): YearMonth | undefined => {
  const match = monthParamPattern.exec(value ?? '');
  if (!match) return undefined;
  return { year: Number(match[1]), month: Number(match[2]) };
};

export const monthParam = ({ year, month }: YearMonth) =>
  `${year}-${String(month).padStart(2, '0')}`;

export const addMonths = ({ year, month }: YearMonth, count: number) => {
  const index = year * 12 + month - 1 + count;
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
};

export const sameMonth = (a: YearMonth, b: YearMonth) =>
  a.year === b.year && a.month === b.month;

export const yearChoices = (todayYear: number, shownYear: number) => {
  const first = Math.min(todayYear - YEARS_AROUND_TODAY, shownYear);
  const last = Math.max(todayYear + YEARS_AROUND_TODAY, shownYear);
  return Array.from({ length: last - first + 1 }, (_, index) => first + index);
};
