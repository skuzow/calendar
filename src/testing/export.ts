import { expect, vi } from 'vitest';

export const exportSheet = () =>
  document.querySelector<HTMLElement>('[data-sw-dialog-content]')!;

export const sheetState = () => exportSheet().getAttribute('data-state');

export const preview = () =>
  exportSheet().querySelector<HTMLImageElement>('img[data-export-preview]')!;

export const previewShown = () =>
  vi.waitFor(() => expect(preview().getAttribute('src')).toMatch(/^blob:/));

export const closeExportSheet = () =>
  exportSheet()
    .querySelector<HTMLButtonElement>('[data-sw-dialog-close]')!
    .click();

export const toastsAboveSheet = () =>
  document
    .querySelector('[data-sw-toast-viewport]')
    ?.closest('[data-sw-dialog-content]') != null;

const textOf = (element: Element, part: string) =>
  element.querySelector(`[data-sw-toast-${part}]`)?.textContent?.trim() ?? '';

const openToasts = () => [
  ...document.querySelectorAll(
    '[data-sw-toast-viewport] [data-sw-toast-root][data-state=open]'
  )
];

export const shownToasts = () =>
  openToasts().map((toast) => ({
    title: textOf(toast, 'title'),
    description: textOf(toast, 'description'),
    role: toast.getAttribute('role')
  }));

export const closeToast = (title: string) => {
  const toast = openToasts().find(
    (candidate) => textOf(candidate, 'title') === title
  );
  if (!toast) throw new Error(`No toast titled "${title}"`);
  return toast.querySelector<HTMLButtonElement>('[data-sw-toast-close]')!;
};

const sheetActions = () => [
  ...exportSheet().querySelectorAll<HTMLButtonElement>(
    '[data-slot=dialog-footer] button'
  )
];

const named = (button: HTMLButtonElement) => button.textContent?.trim() ?? '';

const isHidden = (element: Element | null): boolean =>
  element !== null &&
  (element.hasAttribute('hidden') || isHidden(element.parentElement));

export const visibleActions = () =>
  sheetActions()
    .filter((button) => !isHidden(button))
    .map(named);

export const primaryAction = () =>
  sheetActions()
    .filter(
      (button) => !isHidden(button) && button.classList.contains('bg-ink')
    )
    .map(named);

export const sheetAction = (name: string) => {
  const found = sheetActions().find((button) => named(button) === name);
  if (!found) throw new Error(`No Export sheet action named "${name}"`);
  return found;
};

const stub = (target: object, key: string, value: unknown) =>
  Object.defineProperty(target, key, { configurable: true, value });

export const stubFileSharing = (
  canShareFiles: boolean,
  share: (data: ShareData) => Promise<void> = async () => {}
) => {
  const shareSpy = vi.fn(share);
  stub(
    navigator,
    'canShare',
    (data: ShareData) => canShareFiles && (data.files?.length ?? 0) > 0
  );
  stub(navigator, 'share', shareSpy);
  return shareSpy;
};

export const withoutFileSharing = () => {
  stub(navigator, 'canShare', undefined);
  stub(navigator, 'share', undefined);
};

class FakeClipboardItem {
  constructor(readonly items: Record<string, Blob>) {}
}

export const stubImageClipboard = (
  write: (items: FakeClipboardItem[]) => Promise<void> = async () => {}
) => {
  const writeSpy = vi.fn(write);
  stub(navigator, 'clipboard', { write: writeSpy });
  vi.stubGlobal('ClipboardItem', FakeClipboardItem);
  return writeSpy;
};

export const withoutImageClipboard = () => {
  stub(navigator, 'clipboard', {});
  vi.stubGlobal('ClipboardItem', undefined);
};

export const restoreBrowser = () => {
  for (const key of ['canShare', 'share', 'clipboard'])
    Reflect.deleteProperty(navigator, key);
  vi.unstubAllGlobals();
};

export const abortError = () =>
  new DOMException('Share cancelled', 'AbortError');
