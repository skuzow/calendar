import { describe, expect, it } from 'vitest';
import { monthGrid, type Day } from './month-grid';

const notToday = { year: 2000, month: 1, day: 1 };

const inMonthNumbers = (weeks: Day[][]) =>
  weeks.flat().flatMap((day) => (day.inMonth ? [day.number] : []));

const numbersOf = (week: Day[]) => week.map((day) => day.number);

describe('month grid', () => {
  it('lays out a month as Monday-first weeks', () => {
    const weeks = monthGrid({ year: 2026, month: 12 }, notToday);

    expect(weeks).toHaveLength(5);
    expect(numbersOf(weeks[0]!)).toEqual([30, 1, 2, 3, 4, 5, 6]);
    expect(numbersOf(weeks[4]!)).toEqual([28, 29, 30, 31, 1, 2, 3]);
    expect(weeks[0]![0]).toMatchObject({ key: '2026-11-30', inMonth: false });
    expect(weeks[0]![1]).toMatchObject({ key: '2026-12-01', inMonth: true });
    expect(weeks[4]![6]).toMatchObject({ key: '2027-01-03', inMonth: false });
  });

  it('marks Saturdays and Sundays as weekend', () => {
    const [firstWeek] = monthGrid({ year: 2026, month: 12 }, notToday);

    expect(firstWeek!.map((day) => day.weekend)).toEqual([
      false,
      false,
      false,
      false,
      false,
      true,
      true
    ]);
  });

  it('marks only today', () => {
    const days = monthGrid(
      { year: 2026, month: 12 },
      { year: 2026, month: 12, day: 9 }
    ).flat();

    expect(days.filter((day) => day.today).map((day) => day.key)).toEqual([
      '2026-12-09'
    ]);
  });

  it('gives February of a leap year 29 Days', () => {
    const weeks = monthGrid({ year: 2028, month: 2 }, notToday);

    expect(inMonthNumbers(weeks)).toHaveLength(29);
    expect(weeks.flat().at(-1)).toMatchObject({ key: '2028-03-05' });
  });

  it('starts a month that begins on Sunday in the last column', () => {
    const weeks = monthGrid({ year: 2026, month: 2 }, notToday);

    expect(numbersOf(weeks[0]!)).toEqual([26, 27, 28, 29, 30, 31, 1]);
    expect(weeks[0]![0]).toMatchObject({ key: '2026-01-26' });
    expect(weeks).toHaveLength(5);
  });

  it('gives a month that spans six weeks six rows', () => {
    const weeks = monthGrid({ year: 2026, month: 3 }, notToday);

    expect(weeks).toHaveLength(6);
    expect(numbersOf(weeks[5]!)).toEqual([30, 31, 1, 2, 3, 4, 5]);
  });

  it('gives a February that starts on Monday exactly four weeks', () => {
    const weeks = monthGrid({ year: 2027, month: 2 }, notToday);

    expect(weeks).toHaveLength(4);
    expect(weeks.flat().every((day) => day.inMonth)).toBe(true);
  });
});
