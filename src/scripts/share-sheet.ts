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
  createToastManager(required<HTMLElement>('[data-sw-toast-viewport]'));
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
      toast(t.imageFailed);
      return;
    }
    image = {
      blob,
      url: URL.createObjectURL(blob),
      fileName: monthImageFileName(month)
    };
    preview.src = image.url;
    preview.alt = t.monthImage(name, month.year);
  };

  sheet.subscribe('openChange', ({ open }) => {
    if (open) return;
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
    toast(t.imageDownloaded);
  });

  copy.addEventListener('click', async () => {
    if (!image) return;
    try {
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': image.blob })
      ]);
      sheet.close();
      toast(t.imageCopied);
    } catch {
      toast(t.copyFailed);
    }
  });

  shareFile.addEventListener('click', async () => {
    if (!image) return;
    const file = new File([image.blob], image.fileName, {
      type: 'image/png'
    });
    try {
      await navigator.share({ files: [file] });
      toast(t.imageShared);
    } catch (error) {
      if (!isAbort(error)) toast(t.shareFailed);
    }
  });
};
