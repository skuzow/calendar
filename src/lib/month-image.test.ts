import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { imageTokens, monthImage, type MonthImageInput } from './month-image';

const tenPixelsPerCharacter = (text: string) => [...text].length * 10;

const december2026 = { year: 2026, month: 12 };

const layout = (input: Partial<MonthImageInput> = {}) =>
  monthImage({
    month: december2026,
    notes: () => '',
    locale: 'en',
    color: (token) => token,
    measure: tenPixelsPerCharacter,
    ...input
  });

const notesOf =
  (notes: Record<string, string>) =>
  (key: string): string =>
    notes[key] ?? '';

const cellNumbered = (image: ReturnType<typeof layout>, numeral: string) =>
  image.cells.find((cell) => cell.inMonth && cell.numeral.text === numeral)!;

describe('Month Image layout', () => {
  it('is a 1920 × 1080 image', () => {
    const image = layout();

    expect(image.width).toBe(1920);
    expect(image.height).toBe(1080);
  });

  it('paints each part with its Design System token', () => {
    const image = layout();

    expect(image.paper).toBe('paper');
    expect(image.title.color).toBe('ink');
    expect(image.year.color).toBe('ash');
    expect(image.stamp.color).toBe('stone');
    expect(image.mark.color).toBe('mark');
    expect(image.grid.surface).toBe('surface');
    expect(image.grid.rule).toBe('hairline');
    expect(image.grid.edge).toBe('edge');
    expect(image.weekdays[0]!.color).toBe('stone');
  });

  it.each([':root', '.dark'])(
    'finds every token it paints with in the %s rule of starwind.css',
    (selector) => {
      const stylesheet = readFileSync(
        new URL('../styles/starwind.css', import.meta.url),
        'utf8'
      );
      const start = stylesheet.indexOf(`\n${selector} {`);
      const rule = stylesheet.slice(start, stylesheet.indexOf('\n}', start));

      for (const token of imageTokens)
        expect(rule).toMatch(new RegExp(`--${token}:`));
    }
  );

  it('titles the month in lowercase with the year in ash beside it', () => {
    const image = layout();

    expect(image.title).toMatchObject({ text: 'december', x: 68, y: 142 });
    expect(image.year).toMatchObject({ text: '2026', x: 158, y: 142 });
  });

  it('titles the month in Spanish on the Spanish page', () => {
    expect(layout({ locale: 'es' }).title.text).toBe('diciembre');
  });

  it('places the CALENDAR stamp and the square mark top right', () => {
    const image = layout();

    expect(image.stamp).toMatchObject({ text: 'CALENDAR', x: 1768, y: 138 });
    expect(image.mark).toMatchObject({ x: 1736, y: 123, size: 18 });
  });

  it('heads the columns with the weekdays of each language, Monday first', () => {
    expect(layout({ locale: 'en' }).weekdays.map(({ text }) => text)).toEqual([
      'MON',
      'TUE',
      'WED',
      'THU',
      'FRI',
      'SAT',
      'SUN'
    ]);
    expect(layout({ locale: 'es' }).weekdays.map(({ text }) => text)).toEqual([
      'LUN',
      'MAR',
      'MIÉ',
      'JUE',
      'VIE',
      'SÁB',
      'DOM'
    ]);
  });

  it('colors numerals by month and by Note', () => {
    const image = layout({
      notes: notesOf({ '2026-12-09': 'Dentist 10:00' })
    });

    expect(image.cells[0]!.numeral).toMatchObject({
      text: '30',
      color: 'ash'
    });
    expect(cellNumbered(image, '09').numeral.color).toBe('ink');
    expect(cellNumbered(image, '01').numeral.color).toBe('graphite');
  });

  it('puts weekends and other-month Days on paper, the rest on surface', () => {
    const image = layout();

    expect(image.cells[0]!.background).toBe('paper');
    expect(cellNumbered(image, '01').background).toBe('surface');
    expect(cellNumbered(image, '05').background).toBe('paper');
    expect(cellNumbered(image, '06').background).toBe('paper');
  });

  it('ignores Notes of Days outside the month', () => {
    const image = layout({ notes: notesOf({ '2026-11-30': 'Pay rent' }) });

    expect(image.cells[0]!.lines).toEqual([]);
    expect(image.cells[0]!.numeral.color).toBe('ash');
  });

  it('places the numeral and the Note lines inside their cell', () => {
    const image = layout({
      notes: notesOf({ '2026-12-01': 'Yoga\n19:00' })
    });
    const tuesday = cellNumbered(image, '01');

    expect(tuesday).toMatchObject({ x: 72 + 1776 / 7, y: 240 });
    expect(tuesday.numeral).toMatchObject({ x: 72 + 1776 / 7 + 18, y: 272 });
    expect(tuesday.lines).toEqual([
      expect.objectContaining({ text: 'Yoga', y: 306, color: 'ink' }),
      expect.objectContaining({ text: '19:00', y: 335 })
    ]);
  });

  it('wraps a Note at the cell width, between words', () => {
    const image = layout({
      notes: notesOf({
        '2026-12-03': 'Dinner with Lucia and Marcos at nine'
      })
    });

    expect(cellNumbered(image, '03').lines.map(({ text }) => text)).toEqual([
      'Dinner with Lucia and',
      'Marcos at nine'
    ]);
  });

  it('breaks a word longer than the cell', () => {
    const image = layout({
      notes: notesOf({ '2026-12-03': `see ${'a'.repeat(30)}` })
    });

    expect(cellNumbered(image, '03').lines.map(({ text }) => text)).toEqual([
      'see',
      'a'.repeat(21),
      'a'.repeat(9)
    ]);
  });

  it('cuts the last line that fits with an ellipsis', () => {
    const image = layout({
      notes: notesOf({
        '2026-12-03': 'one\ntwo\nthree\nfour',
        '2026-12-04': 'x'.repeat(100)
      })
    });

    expect(cellNumbered(image, '03').lines.map(({ text }) => text)).toEqual([
      'one',
      'two',
      'three…'
    ]);
    expect(cellNumbered(image, '04').lines.map(({ text }) => text)).toEqual([
      'x'.repeat(21),
      'x'.repeat(21),
      `${'x'.repeat(20)}…`
    ]);
  });

  it('lays a five-week month out in five taller rows', () => {
    const image = layout({ month: december2026 });

    expect(image.cells).toHaveLength(35);
    expect(image.cells[0]!.height).toBeCloseTo(153.6);
    expect(image.grid.rowRules).toHaveLength(5);
  });

  it('lays a six-week month out in six shorter rows holding fewer lines', () => {
    const image = layout({
      month: { year: 2026, month: 11 },
      notes: notesOf({ '2026-11-03': 'one\ntwo\nthree' })
    });

    expect(image.cells).toHaveLength(42);
    expect(image.cells[0]!.height).toBeCloseTo(128);
    expect(image.grid.rowRules).toHaveLength(6);
    expect(cellNumbered(image, '03').lines.map(({ text }) => text)).toEqual([
      'one',
      'two…'
    ]);
  });
});
