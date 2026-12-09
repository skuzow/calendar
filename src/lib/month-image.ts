import type { Locale } from '@/i18n';
import { monthName, weekdayStamps } from '@/i18n/dates';
import type { Theme } from '@/scripts/theme';
import { monthGrid, type YearMonth } from './month-grid';

export interface ImageFont {
  css: string;
  letterSpacing: number;
}

export type Measure = (text: string, font: ImageFont) => number;

export interface MonthImageInput {
  month: YearMonth;
  notes: (dayKey: string) => string;
  locale: Locale;
  theme: Theme;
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
  ground: string;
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
const STAMP = 'CALENDAR';
const ELLIPSIS = '…';

const palettes = {
  light: {
    paper: '#fafafa',
    surface: '#ffffff',
    hairline: '#ebebeb',
    ash: '#c9c9c9',
    graphite: '#8f8f8f',
    stone: '#666666',
    ink: '#171717',
    mark: '#000000',
    edge: 'rgba(0,0,0,0.1)'
  },
  dark: {
    paper: '#0a0a0a',
    surface: '#161616',
    hairline: '#2e2e2e',
    ash: '#575757',
    graphite: '#6e6e6e',
    stone: '#a1a1a1',
    ink: '#ededed',
    mark: '#ffffff',
    edge: 'rgba(255,255,255,0.12)'
  }
} satisfies Record<Theme, Record<string, string>>;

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

const twoDigits = (value: number) => String(value).padStart(2, '0');

const halfPixel = (value: number) => Math.round(value) + 0.5;

export const monthImage = ({
  month,
  notes,
  locale,
  theme,
  measure
}: MonthImageInput): MonthImage => {
  const colour = palettes[theme];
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
  const stampWidth = measure(STAMP, imageFonts.stamp);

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
        ground: day.weekend || !day.inMonth ? colour.paper : colour.surface,
        numeral: {
          text: twoDigits(day.number),
          x: textX,
          y: y + 32,
          font: imageFonts.numeral,
          color: !day.inMonth ? colour.ash : note ? colour.ink : colour.graphite
        },
        lines: note
          ? wrapNote(note, maxLines, fitsNote).map((text, index) => ({
              text,
              x: textX,
              y: y + 66 + index * LINE_HEIGHT,
              font: imageFonts.note,
              color: colour.ink
            }))
          : []
      };
    })
  );

  return {
    width: WIDTH,
    height: HEIGHT,
    paper: colour.paper,
    title: {
      text: name,
      x: titleX,
      y: titleY,
      font: imageFonts.title,
      color: colour.ink
    },
    year: {
      text: String(month.year),
      x: titleX + measure(`${name} `, imageFonts.title),
      y: titleY,
      font: imageFonts.title,
      color: colour.ash
    },
    stamp: {
      text: STAMP,
      x: WIDTH - MARGIN - stampWidth,
      y: MARGIN + 66,
      font: imageFonts.stamp,
      color: colour.stone
    },
    mark: {
      x: WIDTH - MARGIN - stampWidth - 32,
      y: MARGIN + 51,
      size: 18,
      color: colour.mark
    },
    grid: {
      ...grid,
      radius: 6,
      headHeight: HEAD_HEIGHT,
      surface: colour.surface,
      rule: colour.hairline,
      ruleWidth: 1.5,
      edge: colour.edge,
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
      color: colour.stone
    })),
    cells
  };
};
