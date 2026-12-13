import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { dayField, startOn, typeInto } from '@/testing/days';
import { renderPage } from '@/testing/page';
import { atDesktopWidth, atPhoneWidth } from '@/testing/phone';
import {
  preview,
  previewShown,
  exportSheet,
  sheetState,
  shownToasts,
  toastsAboveSheet
} from '@/testing/export';
import EnglishPage from './index.astro';
import SpanishPage from './es/index.astro';

const drawing = vi.hoisted(() => ({
  drawMonthImage: vi.fn(async () => new Blob(['png'], { type: 'image/png' }))
}));

vi.mock('@/scripts/draw-month-image', () => drawing);

const button = (name: string) => {
  const found = [...document.querySelectorAll('button')].find(
    (candidate) =>
      candidate.textContent?.trim() === name ||
      candidate.getAttribute('aria-label') === name
  );
  if (!found) throw new Error(`No button named "${name}"`);
  return found;
};

const downloads = () => {
  const saved: { name: string; href: string }[] = [];
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement
  ) {
    if (this.download)
      saved.push({ name: this.download, href: this.getAttribute('href')! });
  });
  return saved;
};

beforeEach(() => {
  localStorage.clear();
  drawing.drawMonthImage.mockReset();
  startOn(new Date(2026, 11, 9, 10, 0));
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('exporting the Month Image', () => {
  it('opens the Export sheet with a preview of the Shown Month', async () => {
    await renderPage(EnglishPage);

    button('Export').click();
    await previewShown();

    expect(sheetState()).toBe('open');
    expect(exportSheet().textContent).toContain('Export december 2026');
    expect(exportSheet().textContent).toContain('PNG 1920 × 1080');
    expect(preview().alt).toBe('Image of december 2026 with its notes');
  });

  it('draws the Month Image with the Notes written so far', async () => {
    await renderPage(EnglishPage);
    typeInto(dayField('Note for Wednesday, december 9, 2026'), 'Dentist');

    button('Export').click();
    await previewShown();

    const [input] = drawing.drawMonthImage.mock.calls.at(-1) as unknown as [
      { month: unknown; notes: (key: string) => string }
    ];
    expect(input.month).toEqual({ year: 2026, month: 12 });
    expect(input.notes('2026-12-09')).toBe('Dentist');
  });

  it('draws the Month Image in the colours and language on screen', async () => {
    window.history.replaceState(null, '', '/es/');
    await renderPage(SpanishPage);
    document.documentElement.style.setProperty('--paper', '#0a0a0a');

    button('Exportar').click();
    await previewShown();
    window.history.replaceState(null, '', '/');

    const [input] = drawing.drawMonthImage.mock.calls.at(-1) as unknown as [
      { locale: string; color: (token: string) => string }
    ];
    expect(input.locale).toBe('es');
    expect(input.color('paper')).toBe('#0a0a0a');
    expect(exportSheet().textContent).toContain('Exportar diciembre 2026');
  });

  it('exports the Shown Month named in the address', async () => {
    const saved = downloads();
    window.history.replaceState(null, '', '/?month=2027-03');
    await renderPage(EnglishPage);

    button('Export').click();
    await previewShown();
    button('Download').click();
    window.history.replaceState(null, '', '/');

    expect(exportSheet().textContent).toContain('Export march 2027');
    expect(drawing.drawMonthImage).toHaveBeenLastCalledWith(
      expect.objectContaining({ month: { year: 2027, month: 3 } })
    );
    expect(saved.map(({ name }) => name)).toEqual(['calendar-2027-03.png']);
  });

  it('downloads calendar-YYYY-MM.png, closes the Export sheet and says so', async () => {
    const saved = downloads();
    await renderPage(EnglishPage);
    button('Export').click();
    await previewShown();
    const url = preview().getAttribute('src');

    button('Download').click();

    expect(saved).toEqual([{ name: 'calendar-2026-12.png', href: url }]);
    expect(sheetState()).toBe('closed');
    await vi.waitFor(() =>
      expect(shownToasts()).toEqual([
        {
          title: 'Image downloaded',
          description: 'calendar-2026-12.png',
          role: 'status'
        }
      ])
    );
  });

  it('keeps the downloaded image alive until the browser has taken it', async () => {
    downloads();
    const revoke = vi.spyOn(URL, 'revokeObjectURL');
    await renderPage(EnglishPage);
    button('Export').click();
    await previewShown();
    const url = preview().getAttribute('src');
    vi.useFakeTimers();

    button('Download').click();

    expect(revoke).not.toHaveBeenCalledWith(url);
    vi.runAllTimers();
    expect(revoke).toHaveBeenCalledWith(url);
  });

  it('says when the Month Image cannot be made and lets the person try again', async () => {
    drawing.drawMonthImage.mockRejectedValueOnce(new Error('No canvas'));
    await renderPage(EnglishPage);

    button('Export').click();
    await vi.waitFor(() =>
      expect(shownToasts()).toEqual([
        {
          title: 'Couldn’t make the image',
          description: 'Try again.',
          role: 'alert'
        }
      ])
    );
    expect(sheetState()).toBe('closed');

    button('Export').click();
    await previewShown();
  });

  it('keeps a toast already showing above the Export sheet when it opens, and back on the page once it closes', async () => {
    drawing.drawMonthImage.mockRejectedValueOnce(new Error('No canvas'));
    await renderPage(EnglishPage);
    button('Export').click();
    await vi.waitFor(() => expect(shownToasts()).toHaveLength(1));

    button('Export').click();
    await previewShown();
    expect(toastsAboveSheet()).toBe(true);

    button('Close').click();
    expect(toastsAboveSheet()).toBe(false);
    expect(shownToasts()).toHaveLength(1);
  });

  it('lets go of the Month Image once the Export sheet is closed', async () => {
    const revoke = vi.spyOn(URL, 'revokeObjectURL');
    await renderPage(EnglishPage);
    button('Export').click();
    await previewShown();
    const url = preview().getAttribute('src');

    button('Close').click();

    expect(revoke).toHaveBeenCalledWith(url);
    expect(preview().hasAttribute('src')).toBe(false);
  });

  it('offers only the image drawn for the latest opening', async () => {
    const saved = downloads();
    const draws: ((blob: Blob) => void)[] = [];
    drawing.drawMonthImage.mockImplementation(
      () => new Promise<Blob>((resolve) => draws.push(resolve))
    );
    await renderPage(EnglishPage);

    button('Export').click();
    button('Close').click();
    button('Export').click();
    draws[0]!(new Blob(['old'], { type: 'image/png' }));
    await vi.advanceTimersByTimeAsync(0);
    button('Download').click();

    expect(saved).toEqual([]);
    expect(preview().hasAttribute('src')).toBe(false);

    draws[1]!(new Blob(['new'], { type: 'image/png' }));
    await previewShown();
    button('Download').click();
    expect(saved).toHaveLength(1);
  });

  it('drops the image of an Export sheet closed before it was drawn', async () => {
    const draws: [(blob: Blob) => void, (error: Error) => void][] = [];
    drawing.drawMonthImage.mockImplementation(
      () =>
        new Promise<Blob>((resolve, reject) => draws.push([resolve, reject]))
    );
    await renderPage(EnglishPage);

    button('Export').click();
    button('Close').click();
    draws[0]![0](new Blob(['old'], { type: 'image/png' }));
    button('Export').click();
    button('Close').click();
    draws[1]![1](new Error('No canvas'));
    await vi.advanceTimersByTimeAsync(0);

    expect(preview().hasAttribute('src')).toBe(false);
    expect(shownToasts()).toEqual([]);
  });
});

describe('the toast after a Download on a phone', () => {
  afterEach(() => {
    atDesktopWidth();
    window.history.replaceState(null, '', '/');
  });

  const downloadAtPhoneWidth = async (
    exportName: string,
    downloadName: string
  ) => {
    downloads();
    atPhoneWidth();
    button(exportName).click();
    await previewShown();
    button(downloadName).click();
  };

  it('says where the image went instead of its file name', async () => {
    await renderPage(EnglishPage);

    await downloadAtPhoneWidth('Export', 'Download');

    await vi.waitFor(() =>
      expect(shownToasts()).toEqual([
        {
          title: 'Image downloaded',
          description: 'It’s in Photos or Downloads.',
          role: 'status'
        }
      ])
    );
  });

  it('says it in Spanish on the Spanish page', async () => {
    window.history.replaceState(null, '', '/es/');
    await renderPage(SpanishPage);

    await downloadAtPhoneWidth('Exportar', 'Descargar');

    await vi.waitFor(() =>
      expect(shownToasts()).toEqual([
        {
          title: 'Imagen descargada',
          description: 'Está en Fotos o en Descargas.',
          role: 'status'
        }
      ])
    );
  });
});
