import { createDialog } from '@starwind-ui/runtime/dialog';
import { createToastManager, toast } from '@starwind-ui/runtime/toast';
import { dictionaryFor, type Locale } from '@/i18n';
import { monthName } from '@/i18n/dates';
import { monthParam, type YearMonth } from '@/lib/month-grid';
import type { NoteStore } from '@/lib/note-store';
import { drawMonthImage } from './draw-month-image';
import { showButtonAs } from '@/components/starwind/button/variants';
import { required } from './dom';
import { tokenOnScreen } from './theme';

interface ShareSheetOptions {
  locale: Locale;
  store: NoteStore;
  shownMonth: () => YearMonth;
}

interface ShareableImage {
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

interface Message {
  title: string;
  description: string;
}

const showOnTop = (toasts: HTMLElement, host: HTMLElement) => {
  if (toasts.parentElement !== host) host.append(toasts);
  if (typeof toasts.showPopover !== 'function') return;
  if (toasts.matches(':popover-open')) toasts.hidePopover();
  toasts.showPopover();
};

const isPhone = () => window.matchMedia('(width < 40rem)').matches;

export const monthImageFileName = (month: YearMonth) =>
  `calendar-${monthParam(month)}.png`;

const saveFile = ({ url, fileName }: ShareableImage) => {
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
};

export const setUpShareSheet = ({
  locale,
  store,
  shownMonth
}: ShareSheetOptions) => {
  const t = dictionaryFor(locale);
  const sheet = createDialog(required<HTMLElement>('[data-share-sheet]'));
  const toasts = required<HTMLElement>('[data-sw-toast-viewport]');
  createToastManager(toasts);
  const sheetContent = required<HTMLElement>(
    '[data-share-sheet] [data-sw-dialog-content]'
  );
  let sheetOpen = false;
  const toastHost = () => (sheetOpen ? sheetContent : document.body);
  showOnTop(toasts, toastHost());

  const showSuccess = ({ title, description }: Message) => {
    showOnTop(toasts, toastHost());
    toast.success(title, { description });
  };

  const showFailure = ({ title, description }: Message) => {
    showOnTop(toasts, toastHost());
    toast.error(title, { description });
  };
  const title = required<HTMLElement>('[data-share-title]');
  const preview = required<HTMLImageElement>('[data-share-preview]');
  const copy = required<HTMLElement>('[data-share-copy]');
  const download = required<HTMLElement>('[data-share-download]');
  const shareFile = required<HTMLElement>('[data-share-file]');
  let image: ShareableImage | undefined;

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
    title.textContent = t.shareMonth(name, month.year);
    release();
    const blob = await draw(month);
    if (thisDraw !== latestDraw) return;
    if (!blob) {
      sheet.close();
      showFailure(t.imageFailed);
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
    if (open) return;
    showOnTop(toasts, toastHost());
    latestDraw++;
    release();
  });

  required('[data-share]').addEventListener('click', () => {
    offerWhatTheBrowserCanDo();
    sheet.open();
    const { year, month } = shownMonth();
    void prepare({ year, month });
  });

  const handOver = () => {
    const handed = image;
    image = undefined;
    return handed;
  };

  download.addEventListener('click', () => {
    const downloaded = handOver();
    if (!downloaded) return;
    saveFile(downloaded);
    sheet.close();
    setTimeout(() => URL.revokeObjectURL(downloaded.url));
    showSuccess(
      isPhone()
        ? t.imageDownloadedOnPhone
        : t.imageDownloaded(downloaded.fileName)
    );
  });

  copy.addEventListener('click', async () => {
    if (!image) return;
    try {
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': image.blob })
      ]);
      sheet.close();
      showSuccess(t.imageCopied);
    } catch {
      showFailure(t.copyFailed);
    }
  });

  shareFile.addEventListener('click', async () => {
    if (!image) return;
    const { blob, fileName, month } = image;
    const file = new File([blob], fileName, { type: 'image/png' });
    try {
      await navigator.share({ files: [file] });
      showSuccess(t.imageShared(monthName(locale, month.month), month.year));
    } catch (error) {
      if (!isAbort(error)) showFailure(t.shareFailed);
    }
  });
};
