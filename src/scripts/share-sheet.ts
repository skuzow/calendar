import { createDialog } from '@starwind-ui/runtime/dialog';
import { createToastManager, toast } from '@starwind-ui/runtime/toast';
import { dictionaryFor, type Locale } from '@/i18n';
import { monthName } from '@/i18n/dates';
import { monthKeyPrefix, type YearMonth } from '@/lib/month-grid';
import type { NoteStore } from '@/lib/note-store';
import { drawMonthImage } from './draw-month-image';
import { currentTheme } from './theme';

interface ShareSheetOptions {
  locale: Locale;
  store: NoteStore;
  shownMonth: () => YearMonth;
}

interface PreparedImage {
  url: string;
  fileName: string;
}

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
  let prepared: PreparedImage | undefined;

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
      url: URL.createObjectURL(blob),
      fileName: monthImageFileName(month)
    };
    preview.src = prepared.url;
    preview.alt = t.monthImage(name, month.year);
  };

  required('[data-share]').addEventListener('click', () => {
    sheet.open();
    const { year, month } = shownMonth();
    void prepare({ year, month });
  });

  required('[data-share-download]').addEventListener('click', () => {
    if (!prepared) return;
    saveFile(prepared);
    toast(t.imageDownloaded);
  });
};
