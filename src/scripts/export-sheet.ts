import { createDialog } from '@starwind-ui/runtime/dialog';
import { createToastManager, toast } from '@starwind-ui/runtime/toast';
import { dictionaryFor, type Locale } from '@/i18n';
import type { Message } from '@/i18n/en';
import { monthName } from '@/i18n/dates';
import { monthParam, type YearMonth } from '@/lib/month-grid';
import type { NoteStore } from '@/lib/note-store';
import { drawMonthImage } from './draw-month-image';
import { showButtonAs } from '@/components/starwind/button/variants';
import { required } from './dom';
import { tokenOnScreen } from './theme';

interface ExportSheetOptions {
  locale: Locale;
  store: NoteStore;
  shownMonth: () => YearMonth;
}

interface ExportableImage {
  blob: Blob;
  url: string;
  fileName: string;
  month: YearMonth;
}

const probeFile = () =>
  new File([new Blob()], 'calendar.png', { type: 'image/png' });

const canShareFiles = () =>
  typeof navigator.share === 'function' &&
  typeof navigator.canShare === 'function' &&
  navigator.canShare({ files: [probeFile()] });

const canCopyImages = () =>
  typeof navigator.clipboard?.write === 'function' &&
  typeof globalThis.ClipboardItem === 'function';

const isAbort = (error: unknown) =>
  error instanceof Error && error.name === 'AbortError';

const showOnTop = (toasts: HTMLElement, host: HTMLElement) => {
  if (toasts.parentElement !== host) host.append(toasts);
  if (typeof toasts.showPopover !== 'function') return;
  if (toasts.matches(':popover-open')) toasts.hidePopover();
  toasts.showPopover();
};

const belowTailwindSm = '(width < 40rem)';

const isPhone = () => window.matchMedia(belowTailwindSm).matches;

export const monthImageFileName = (month: YearMonth) =>
  `calendar-${monthParam(month)}.png`;

const saveFile = ({ url, fileName }: ExportableImage) => {
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
};

export const setUpExportSheet = ({
  locale,
  store,
  shownMonth
}: ExportSheetOptions) => {
  const t = dictionaryFor(locale);
  const sheet = createDialog(required<HTMLElement>('[data-export-sheet]'));
  const toasts = required<HTMLElement>('[data-sw-toast-viewport]');
  createToastManager(toasts);
  const sheetContent = required<HTMLElement>(
    '[data-export-sheet] [data-sw-dialog-content]'
  );
  let sheetOpen = false;
  const toastHost = () => (sheetOpen ? sheetContent : document.body);
  showOnTop(toasts, toastHost());

  const show = (kind: 'success' | 'error', { title, description }: Message) => {
    showOnTop(toasts, toastHost());
    toast[kind](title, { description });
  };

  const title = required<HTMLElement>('[data-export-title]');
  const preview = required<HTMLImageElement>('[data-export-preview]');
  const copy = required<HTMLElement>('[data-export-copy]');
  const download = required<HTMLElement>('[data-export-download]');
  const shareFile = required<HTMLElement>('[data-share-file]');
  let image: ExportableImage | undefined;

  const offerWhatTheBrowserCanDo = () => {
    const sharing = canShareFiles();
    shareFile.hidden = !sharing;
    copy.hidden = !canCopyImages();
    showButtonAs(download, sharing ? 'outline' : 'default');
  };

  let latestDraw = 0;

  const release = () => {
    if (image) URL.revokeObjectURL(image.url);
    image = undefined;
    preview.removeAttribute('src');
    preview.alt = '';
  };

  const draw = async (month: YearMonth) => {
    try {
      return await drawMonthImage({
        month,
        notes: store.note,
        locale,
        color: tokenOnScreen
      });
    } catch {
      return undefined;
    }
  };

  const prepare = async (month: YearMonth) => {
    const thisDraw = ++latestDraw;
    const name = monthName(locale, month.month);
    title.textContent = t.exportMonth(name, month.year);
    release();
    const blob = await draw(month);
    if (thisDraw !== latestDraw) return;
    if (!blob) {
      sheet.close();
      show('error', t.imageFailed);
      return;
    }
    image = {
      blob,
      url: URL.createObjectURL(blob),
      fileName: monthImageFileName(month),
      month
    };
    preview.src = image.url;
    preview.alt = t.monthImage(name, month.year);
  };

  sheet.subscribe('openChange', ({ open }) => {
    sheetOpen = open;
    showOnTop(toasts, toastHost());
    if (open) return;
    latestDraw++;
    release();
  });

  required('[data-export]').addEventListener('click', () => {
    offerWhatTheBrowserCanDo();
    sheet.open();
    const { year, month } = shownMonth();
    void prepare({ year, month });
  });

  const takeImage = () => {
    const handed = image;
    image = undefined;
    return handed;
  };

  download.addEventListener('click', () => {
    const downloaded = takeImage();
    if (!downloaded) return;
    saveFile(downloaded);
    sheet.close();
    setTimeout(() => URL.revokeObjectURL(downloaded.url));
    show(
      'success',
      isPhone()
        ? t.imageDownloadedOnPhone
        : t.imageDownloaded(downloaded.fileName)
    );
  });

  copy.addEventListener('click', async () => {
    const copying = image;
    if (!copying) return;
    try {
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': copying.blob })
      ]);
      if (image === copying) sheet.close();
      show('success', t.imageCopied);
    } catch {
      show('error', t.copyFailed);
    }
  });

  shareFile.addEventListener('click', async () => {
    if (!image) return;
    const { blob, fileName, month } = image;
    const file = new File([blob], fileName, { type: 'image/png' });
    try {
      await navigator.share({ files: [file] });
      show(
        'success',
        t.imageShared(monthName(locale, month.month), month.year)
      );
    } catch (error) {
      if (!isAbort(error)) show('error', t.shareFailed);
    }
  });
};
