import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { startOn } from '@/testing/days';
import { renderPage } from '@/testing/page';
import { atPhoneWidth } from '@/testing/phone';
import {
  abortError,
  closeToast,
  preview,
  primaryAction,
  sheetAction,
  exportSheet,
  sheetState,
  shownToasts,
  previewShown,
  restoreBrowser,
  stubFileSharing,
  stubImageClipboard,
  visibleActions,
  withoutFileSharing,
  withoutImageClipboard
} from '@/testing/export';
import SpanishPage from './es/index.astro';
import EnglishPage from './index.astro';

const drawing = vi.hoisted(() => ({
  drawMonthImage: vi.fn(async () => new Blob(['png'], { type: 'image/png' }))
}));

vi.mock('@/scripts/draw-month-image', () => drawing);

const openExportSheet = async (page = EnglishPage) => {
  await renderPage(page);
  document.querySelector<HTMLButtonElement>('[data-export]')!.click();
  await previewShown();
};

beforeEach(() => {
  localStorage.clear();
  startOn(new Date(2026, 11, 9, 10, 0));
});

afterEach(() => {
  restoreBrowser();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('Export sheet actions follow what the browser can do', () => {
  it('offers Copy, Download and Share with Share primary when it can share files and copy images', async () => {
    stubFileSharing(true);
    stubImageClipboard();
    await openExportSheet();

    expect(visibleActions()).toEqual(['Copy', 'Download', 'Share']);
    expect(primaryAction()).toEqual(['Share']);
  });

  it('offers Copiar, Descargar and Compartir with Compartir primary on the Spanish page', async () => {
    stubFileSharing(true);
    stubImageClipboard();
    await openExportSheet(SpanishPage);

    expect(visibleActions()).toEqual(['Copiar', 'Descargar', 'Compartir']);
    expect(primaryAction()).toEqual(['Compartir']);
  });

  it('hides Share and makes Download primary when it cannot share files', async () => {
    stubFileSharing(false);
    stubImageClipboard();
    await openExportSheet();

    expect(visibleActions()).toEqual(['Copy', 'Download']);
    expect(primaryAction()).toEqual(['Download']);
  });

  it('hides Share when the browser has no share menu at all', async () => {
    withoutFileSharing();
    stubImageClipboard();
    await openExportSheet();

    expect(visibleActions()).toEqual(['Copy', 'Download']);
    expect(primaryAction()).toEqual(['Download']);
  });

  it('hides Copy when it cannot write images to the clipboard', async () => {
    stubFileSharing(true);
    withoutImageClipboard();
    await openExportSheet();

    expect(visibleActions()).toEqual(['Download', 'Share']);
    expect(primaryAction()).toEqual(['Share']);
  });

  it('offers only Download, as primary, when it can neither share nor copy', async () => {
    withoutFileSharing();
    withoutImageClipboard();
    await openExportSheet();

    expect(visibleActions()).toEqual(['Download']);
    expect(primaryAction()).toEqual(['Download']);
  });
});

const settled = async (spy: { mock: { results: { value: unknown }[] } }) => {
  await Promise.allSettled(spy.mock.results.map(({ value }) => value));
  await Promise.resolve();
};

describe('sharing through the device share menu', () => {
  it('hands the Month Image to the share menu and says it was shared', async () => {
    const share = stubFileSharing(true);
    await openExportSheet();

    sheetAction('Share').click();

    await vi.waitFor(() =>
      expect(shownToasts()).toEqual([
        { title: 'Image shared', description: 'december 2026', role: 'status' }
      ])
    );
    expect(sheetState()).toBe('open');
    const [{ files }] = share.mock.calls[0]!;
    expect(files?.map(({ name, type }) => ({ name, type }))).toEqual([
      { name: 'calendar-2026-12.png', type: 'image/png' }
    ]);
  });

  it('says nothing when the share menu is cancelled', async () => {
    const share = stubFileSharing(true, async () => {
      throw abortError();
    });
    await openExportSheet();

    sheetAction('Share').click();
    await settled(share);

    expect(share).toHaveBeenCalledOnce();
    expect(shownToasts()).toEqual([]);
    expect(sheetState()).toBe('open');
  });

  it('suggests downloading when sharing fails', async () => {
    stubFileSharing(true, async () => {
      throw new DOMException('Not allowed', 'NotAllowedError');
    });
    await openExportSheet();

    sheetAction('Share').click();

    await vi.waitFor(() =>
      expect(shownToasts()).toEqual([
        {
          title: 'Couldn’t share',
          description: 'Try downloading it.',
          role: 'alert'
        }
      ])
    );
    expect(sheetState()).toBe('open');
  });
});

describe('copying the Month Image', () => {
  it('writes the PNG to the clipboard, closes the Export sheet and says it was copied', async () => {
    const write = stubImageClipboard();
    await openExportSheet();

    sheetAction('Copy').click();

    await vi.waitFor(() =>
      expect(shownToasts()).toEqual([
        {
          title: 'Image copied',
          description: 'Paste it anywhere.',
          role: 'status'
        }
      ])
    );
    expect(sheetState()).toBe('closed');
    const [[item]] = write.mock.calls[0]!;
    expect(Object.keys(item!.items)).toEqual(['image/png']);
    expect(await item!.items['image/png']!.text()).toBe('png');
  });

  it('leaves an Export sheet opened again open when an earlier Copy finishes', async () => {
    const writes: (() => void)[] = [];
    stubImageClipboard(
      () => new Promise<void>((resolve) => writes.push(resolve))
    );
    await openExportSheet();
    sheetAction('Copy').click();
    exportSheet()
      .querySelector<HTMLButtonElement>('[data-sw-dialog-close]')!
      .click();
    document.querySelector<HTMLButtonElement>('[data-export]')!.click();
    await previewShown();

    writes[0]!();

    await vi.waitFor(() =>
      expect(shownToasts()).toEqual([
        {
          title: 'Image copied',
          description: 'Paste it anywhere.',
          role: 'status'
        }
      ])
    );
    expect(sheetState()).toBe('open');
    expect(preview().getAttribute('src')).toMatch(/^blob:/);
  });

  it('suggests downloading when the browser refuses to copy the image', async () => {
    stubImageClipboard(async () => {
      throw new DOMException('Not allowed', 'NotAllowedError');
    });
    await openExportSheet();

    sheetAction('Copy').click();

    await vi.waitFor(() =>
      expect(shownToasts()).toEqual([
        {
          title: 'Couldn’t copy',
          description: 'This browser can’t copy images. Download it instead.',
          role: 'alert'
        }
      ])
    );
    expect(sheetState()).toBe('open');
  });

  it('says it was copied in Spanish on the Spanish page', async () => {
    stubImageClipboard();
    await openExportSheet(SpanishPage);

    sheetAction('Copiar').click();

    await vi.waitFor(() =>
      expect(shownToasts()).toEqual([
        {
          title: 'Imagen copiada',
          description: 'Pégala donde quieras.',
          role: 'status'
        }
      ])
    );
  });

  it('says it could not copy in Spanish on the Spanish page', async () => {
    stubImageClipboard(async () => {
      throw new DOMException('Not allowed', 'NotAllowedError');
    });
    await openExportSheet(SpanishPage);

    sheetAction('Copiar').click();

    await vi.waitFor(() =>
      expect(shownToasts()).toEqual([
        {
          title: 'No se pudo copiar',
          description: 'El navegador no deja copiar imágenes. Descárgala.',
          role: 'alert'
        }
      ])
    );
  });
});

describe('closing a toast', () => {
  it('closes the toast with its Close button', async () => {
    stubImageClipboard();
    await openExportSheet();
    sheetAction('Copy').click();
    await vi.waitFor(() => expect(shownToasts()).toHaveLength(1));

    const close = closeToast('Image copied');
    expect(close.getAttribute('aria-label')).toBe('Close');
    close.click();

    expect(shownToasts()).toEqual([]);
  });

  it('labels the Close button Cerrar on the Spanish page', async () => {
    stubImageClipboard();
    await openExportSheet(SpanishPage);
    sheetAction('Copiar').click();
    await vi.waitFor(() => expect(shownToasts()).toHaveLength(1));

    expect(closeToast('Imagen copiada').getAttribute('aria-label')).toBe(
      'Cerrar'
    );
  });
});

describe('the Export sheet on a phone', () => {
  const phoneClasses = (element: Element) =>
    [...element.classList].filter(
      (name) => !name.includes(':') || name.startsWith('max-sm:')
    );

  it('is a bottom sheet with Copy and Download side by side and Share full width below, all 44px', async () => {
    atPhoneWidth();
    stubFileSharing(true);
    stubImageClipboard();
    await openExportSheet();

    expect(phoneClasses(exportSheet())).toEqual(
      expect.arrayContaining(['inset-x-0', 'bottom-0', 'w-full'])
    );
    for (const name of ['Copy', 'Download'])
      expect(phoneClasses(sheetAction(name))).toEqual(
        expect.arrayContaining(['max-sm:flex-1', 'max-sm:h-11', 'touch-target'])
      );
    expect(phoneClasses(sheetAction('Share'))).toEqual(
      expect.arrayContaining([
        'max-sm:basis-full',
        'max-sm:h-11',
        'touch-target'
      ])
    );
    expect(visibleActions()).toEqual(['Copy', 'Download', 'Share']);
  });
});
