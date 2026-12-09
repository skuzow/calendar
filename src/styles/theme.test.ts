import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const stylesheet = readFileSync(
  new URL('./starwind.css', import.meta.url),
  'utf8'
);

const designSystemColours = [
  'paper',
  'surface',
  'wash',
  'hairline',
  'ash',
  'smoke',
  'graphite',
  'slate',
  'stone',
  'charcoal',
  'ink',
  'on-ink',
  'ink-hover',
  'mark',
  'green',
  'green-light'
];

const themeBlock = (selector: string) => {
  const start = stylesheet.indexOf(`\n${selector} {`);
  if (start === -1) throw new Error(`No ${selector} block in starwind.css`);
  return stylesheet.slice(start, stylesheet.indexOf('\n}', start));
};

const valueIn = (block: string, token: string) =>
  block.match(new RegExp(`--${token}:\\s*([^;]+);`))?.[1]?.trim();

describe('theme tokens', () => {
  it.each(designSystemColours)(
    'gives %s a light and a dark value',
    (token) => {
      expect(valueIn(themeBlock(':root'), token)).toMatch(/^#[0-9a-f]{6}$/);
      expect(valueIn(themeBlock('.dark'), token)).toMatch(/^#[0-9a-f]{6}$/);
    }
  );

  it('switches paper and ink between the themes', () => {
    expect(valueIn(themeBlock(':root'), 'paper')).toBe('#fafafa');
    expect(valueIn(themeBlock('.dark'), 'paper')).toBe('#0a0a0a');
    expect(valueIn(themeBlock(':root'), 'ink')).toBe('#171717');
    expect(valueIn(themeBlock('.dark'), 'ink')).toBe('#ededed');
  });
});
