import { createDialog } from '@starwind-ui/runtime/dialog';
import { createToastManager, toast } from '@starwind-ui/runtime/toast';
import { dictionaryFor, type Locale } from '@/i18n';
import { monthName } from '@/i18n/dates';
import { monthKeyPrefix, type YearMonth } from '@/lib/month-grid';
import type { NoteStore } from '@/lib/note-store';
import { drawMonthImage } from './draw-month-image';
import { button } from '@/components/starwind/button/variants';
import { currentTheme } from './theme';

interface ShareSheetOptions {
  locale: Locale;
  store: NoteStore;
  shownMonth: () => YearMonth;
}

interface PreparedImage {
  blob: Blob;
  url: string;
  fileName: string;
}

type ButtonVariant = keyof typeof button.variants.variant;

const variantClasses = (variant: ButtonVariant) =>
  String(button.variants.variant[variant]).split(' ');

const showAs = (target: HTMLElement, variant: ButtonVariant) => {
  target.classList.remove(
    ...variantClasses('default'),
    ...variantClasses('outline')
  );
  target.classList.add(...variantClasses(variant));
};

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

const required = <T extends Element>(selector: string) => {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Calendar page is missing ${selector}`);
  return element;
};

export const monthImageFileName = (month: YearMonth) =>
  `calendar-${monthKeyPrefix(month).slice(0, -1)}.png`;

const saveFile = ({ url, fileName }: PreparedImage) => {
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
  let prepared: PreparedImage | undefined;

  const offerWhatTheBrowserCanDo = () => {
    const sharing = canShareFiles();
    shareFile.hidden = !sharing;
    copy.hidden = !canCopyImages();
    showAs(download, sharing ? 'outline' : 'default');
  };

  const prepare = async (month: YearMonth) => {
    const name = monthName(locale, month.month);
    title.textContent = t.shareMonth(name, month.year);
    if (prepared) URL.revokeObjectURL(prepared.url);
    prepared = undefined;
    preview.removeAttribute('src');
    preview.alt = '';
    const blob = await drawMonthImage({
      month,
      notes: store.note,
      locale,
      theme: currentTheme()
    });
    prepared = {
      blob,
      url: URL.createObjectURL(blob),
      fileName: monthImageFileName(month)
    };
    preview.src = prepared.url;
    preview.alt = t.monthImage(name, month.year);
  };

  required('[data-share]').addEventListener('click', () => {
    offerWhatTheBrowserCanDo();
    sheet.open();
    const { year, month } = shownMonth();
    void prepare({ year, month });
  });

  download.addEventListener('click', () => {
    if (!prepared) return;
    saveFile(prepared);
    toast(t.imageDownloaded);
  });

  copy.addEventListener('click', async () => {
    if (!prepared) return;
    try {
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': prepared.blob })
      ]);
      toast(t.imageCopied);
    } catch {
      toast(t.copyFailed);
    }
  });

  shareFile.addEventListener('click', async () => {
    if (!prepared) return;
    const file = new File([prepared.blob], prepared.fileName, {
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
