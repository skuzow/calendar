import { vi } from 'vitest';

export const NOTES_KEY = 'calendar:v1';

export const startOn = (now: Date) => {
  vi.useFakeTimers({ now, toFake: ['Date', 'setTimeout', 'clearTimeout'] });
};

export const dayFields = () => [
  ...document.querySelectorAll<HTMLTextAreaElement>('textarea[aria-label]')
];

export const dayFieldLabels = () =>
  dayFields().map((field) => field.getAttribute('aria-label'));

export const dayField = (label: string) => {
  const field = dayFields().find(
    (candidate) => candidate.getAttribute('aria-label') === label
  );
  if (!field) throw new Error(`No Day field labelled "${label}"`);
  return field;
};

export const typeInto = (field: HTMLTextAreaElement, text: string) => {
  field.focus();
  field.value = text;
  field.dispatchEvent(new Event('input', { bubbles: true }));
};

export const pressKey = (target: Element, key: string) => {
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
};

export const deliverClearEvent = () => {
  window.dispatchEvent(
    new StorageEvent('storage', { key: null, storageArea: localStorage })
  );
};

export const clearSiteDataFromAnotherTab = () => {
  localStorage.clear();
  deliverClearEvent();
};

export const deliverRemovalEvent = () => {
  window.dispatchEvent(
    new StorageEvent('storage', {
      key: NOTES_KEY,
      newValue: null,
      storageArea: localStorage
    })
  );
};

export const removeNotesFromAnotherTab = () => {
  localStorage.removeItem(NOTES_KEY);
  deliverRemovalEvent();
};

export const storedNotes = (): unknown =>
  JSON.parse(localStorage.getItem(NOTES_KEY) ?? 'null');

const visibleText = (node: Node): string[] => {
  if (node instanceof HTMLElement && node.hidden) return [];
  if (node.nodeType === Node.TEXT_NODE) return [node.textContent!.trim()];
  return [...node.childNodes].flatMap(visibleText);
};

export const metaLine = () => {
  const line = document.querySelector('[data-meta-line]');
  return line ? visibleText(line).filter(Boolean).join(' ') : '';
};

export const dayNumerals = () =>
  [...document.querySelectorAll('[data-day]')].map(
    (day) => day.querySelector('[data-numeral]')?.textContent?.trim() ?? ''
  );

export const writeFromAnotherTab = (notes: Record<string, string>) => {
  const newValue = JSON.stringify(notes);
  localStorage.setItem(NOTES_KEY, newValue);
  window.dispatchEvent(
    new StorageEvent('storage', {
      key: NOTES_KEY,
      newValue,
      storageArea: localStorage
    })
  );
};
