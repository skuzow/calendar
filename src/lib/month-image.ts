import { dictionaryFor, type Locale } from '@/i18n';
import { monthName, weekdayStamps } from '@/i18n/dates';
import {
  monthGrid,
  twoDigits,
  type DayKey,
  type YearMonth
} from './month-grid';

export interface ImageFont {
  css: string;
  letterSpacing: number;
}

export type Measure = (text: string, font: ImageFont) => number;

export const imageTokens = [
  'paper',
  'surface',
  'hairline',
  'ash',
  'graphite',
  'stone',
  'ink',
  'mark',
  'edge'
] as const;

export type ImageToken = (typeof imageTokens)[number];

export interface MonthImageInput {
  month: YearMonth;
  notes: (key: DayKey) => string;
  locale: Locale;
  color: (token: ImageToken) => string;
  measure: Measure;
}

export interface ImageText {
  text: string;
  x: number;
  y: number;
  font: ImageFont;
  color: string;
}

export interface ImageCell {
  x: number;
  y: number;
  width: number;
  height: number;
  inMonth: boolean;
  background: string;
  numeral: ImageText;
  lines: ImageText[];
}

export interface MonthImage {
  width: number;
  height: number;
  paper: string;
  title: ImageText;
  year: ImageText;
  stamp: ImageText;
  mark: { x: number; y: number; size: number; color: string };
  grid: {
    x: number;
    y: number;
    width: number;
    height: number;
    radius: number;
    headHeight: number;
    surface: string;
    rule: string;
    ruleWidth: number;
    edge: string;
    columnRules: number[];
    rowRules: number[];
  };
  weekdays: ImageText[];
  cells: ImageCell[];
}

const WIDTH = 1920;
const HEIGHT = 1080;
const MARGIN = 72;
const HEAD_HEIGHT = 48;
const CELL_PADDING = 18;
const LINE_HEIGHT = 29;
const ELLIPSIS = '…';

export const imageFonts = {
  title: { css: '450 88px Geist', letterSpacing: -5.28 },
  stamp: { css: '500 15px "Geist Mono"', letterSpacing: 1.6 },
  weekday: { css: '500 15px "Geist Mono"', letterSpacing: 1.1 },
  numeral: { css: '400 18px "Geist Mono"', letterSpacing: 0 },
  note: { css: '400 21px Geist', letterSpacing: -0.1 }
} satisfies Record<string, ImageFont>;

const breakLongLine = (line: string, fits: (text: string) => boolean) => {
  const pieces: string[] = [];
  let chunk = '';
  for (const character of line) {
    if (chunk && !fits(chunk + character)) {
      pieces.push(chunk);
      chunk = '';
    }
    chunk += character;
  }
  return { full: pieces, rest: chunk };
};

const wrapParagraph = (paragraph: string, fits: (text: string) => boolean) => {
  const lines: string[] = [];
  let line = '';
  for (const piece of paragraph.split(/(\s+)/)) {
    if (!piece) continue;
    if (fits(line + piece)) {
      line += piece;
      continue;
    }
    if (line.trim()) {
      lines.push(line.trimEnd());
      line = piece.trimStart();
    } else line += piece;
    if (!fits(line)) {
      const { full, rest } = breakLongLine(line, fits);
      lines.push(...full);
      line = rest;
    }
  }
  lines.push(line.trimEnd());
  return lines;
};

const wrapNote = (
  note: string,
  maxLines: number,
  fits: (text: string) => boolean
) => {
  const lines = note
    .split('\n')
    .flatMap((paragraph) => wrapParagraph(paragraph, fits));
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  let last = kept.at(-1)!;
  while (last && !fits(last + ELLIPSIS)) last = last.slice(0, -1);
  kept[maxLines - 1] = last.trimEnd() + ELLIPSIS;
  return kept;
};

const numeralToken = (inMonth: boolean, hasNote: boolean): ImageToken => {
  if (!inMonth) return 'ash';
  return hasNote ? 'ink' : 'graphite';
};

const halfPixel = (value: number) => Math.round(value) + 0.5;

export const monthImage = ({
  month,
  notes,
  locale,
  color,
  measure
}: MonthImageInput): MonthImage => {
  const weeks = monthGrid(month, { ...month, day: 0 });
  const grid = {
    x: MARGIN,
    y: MARGIN + 120,
    width: WIDTH - 2 * MARGIN,
    height: HEIGHT - MARGIN - (MARGIN + 120)
  };
  const columnWidth = grid.width / 7;
  const rowHeight = (grid.height - HEAD_HEIGHT) / weeks.length;
  const noteWidth = columnWidth - 2 * CELL_PADDING;
  const maxLines = Math.max(1, Math.floor((rowHeight - 56) / LINE_HEIGHT));
  const fitsNote = (text: string) =>
    measure(text, imageFonts.note) <= noteWidth;

  const name = monthName(locale, month.month);
  const titleX = MARGIN - 4;
  const titleY = MARGIN + 70;
  const stamp = dictionaryFor(locale).title.toLocaleUpperCase(locale);
  const stampWidth = measure(stamp, imageFonts.stamp);

  const cells = weeks.flatMap((week, row) =>
    week.map((day, column): ImageCell => {
      const x = grid.x + column * columnWidth;
      const y = grid.y + HEAD_HEIGHT + row * rowHeight;
      const note = day.inMonth ? notes(day.key).trim() : '';
      const textX = x + CELL_PADDING;
      return {
        x,
        y,
        width: columnWidth,
        height: rowHeight,
        inMonth: day.inMonth,
        background:
          day.weekend || !day.inMonth ? color('paper') : color('surface'),
        numeral: {
          text: twoDigits(day.number),
          x: textX,
          y: y + 32,
          font: imageFonts.numeral,
          color: color(numeralToken(day.inMonth, note !== ''))
        },
        lines: note
          ? wrapNote(note, maxLines, fitsNote).map((text, index) => ({
              text,
              x: textX,
              y: y + 66 + index * LINE_HEIGHT,
              font: imageFonts.note,
              color: color('ink')
            }))
          : []
      };
    })
  );

  return {
    width: WIDTH,
    height: HEIGHT,
    paper: color('paper'),
    title: {
      text: name,
      x: titleX,
      y: titleY,
      font: imageFonts.title,
      color: color('ink')
    },
    year: {
      text: String(month.year),
      x: titleX + measure(`${name} `, imageFonts.title),
      y: titleY,
      font: imageFonts.title,
      color: color('ash')
    },
    stamp: {
      text: stamp,
      x: WIDTH - MARGIN - stampWidth,
      y: MARGIN + 66,
      font: imageFonts.stamp,
      color: color('stone')
    },
    mark: {
      x: WIDTH - MARGIN - stampWidth - 32,
      y: MARGIN + 51,
      size: 18,
      color: color('mark')
    },
    grid: {
      ...grid,
      radius: 6,
      headHeight: HEAD_HEIGHT,
      surface: color('surface'),
      rule: color('hairline'),
      ruleWidth: 1.5,
      edge: color('edge'),
      columnRules: [1, 2, 3, 4, 5, 6].map((column) =>
        halfPixel(grid.x + column * columnWidth)
      ),
      rowRules: weeks.map((_, row) =>
        halfPixel(grid.y + HEAD_HEIGHT + row * rowHeight)
      )
    },
    weekdays: weekdayStamps(locale).map((stamp, column) => ({
      text: stamp.toLocaleUpperCase(locale),
      x: grid.x + column * columnWidth + CELL_PADDING,
      y: grid.y + 30,
      font: imageFonts.weekday,
      color: color('stone')
    })),
    cells
  };
};
