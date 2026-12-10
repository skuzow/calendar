import { describe, expect, it } from 'vitest';
import { fullDate, monthName, weekdayStamps } from './dates';

describe('dates in each language', () => {
  it('writes month names in lowercase', () => {
    expect(monthName('en', 12)).toBe('december');
    expect(monthName('es', 12)).toBe('diciembre');
    expect(monthName('en', 1)).toBe('january');
  });

  it('stamps the weekdays from Monday', () => {
    expect(weekdayStamps('en')).toEqual([
      'Mon',
      'Tue',
      'Wed',
      'Thu',
      'Fri',
      'Sat',
      'Sun'
    ]);
    expect(weekdayStamps('es')).toEqual([
      'lun',
      'mar',
      'mié',
      'jue',
      'vie',
      'sáb',
      'dom'
    ]);
  });

  it('writes a Day as a full date the local way', () => {
    expect(fullDate('en', { year: 2026, month: 12, day: 9 })).toBe(
      'Wednesday, december 9'
    );
    expect(fullDate('es', { year: 2026, month: 12, day: 9 })).toBe(
      'miércoles, 9 de diciembre'
    );
  });

  it('keeps the date whatever the time zone', () => {
    expect(fullDate('en', { year: 2027, month: 1, day: 1 })).toBe(
      'Friday, january 1'
    );
  });
});
