import type { Locale } from '@/i18n';
import { localDate } from '@/lib/month-grid';
import { createNoteStore, NOTES_KEY } from '@/lib/note-store';
import { parseMonthParam } from '@/lib/shown-month';
import { mountMonthNavigation } from './month-navigation';
import { mountMonthView } from './month-view';
import { setUpExportSheet } from './export-sheet';
import { setUpThemeSwitch } from './theme-switch';
import './language-switch';

const browserStorage = () => {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
};

const today = localDate(new Date());
const store = createNoteStore(browserStorage());
const locale = document.documentElement.lang as Locale;
const view = mountMonthView({ locale, store, today });

mountMonthNavigation({
  locale,
  today,
  shownAtStart:
    parseMonthParam(new URLSearchParams(window.location.search).get('month')) ??
    today,
  show: view.show
});
window.addEventListener('pagehide', store.flush);
window.addEventListener('storage', (event) => {
  const notesRemoved = event.key === NOTES_KEY && event.newValue === null;
  if (event.key === null || notesRemoved) view.syncAfterClear();
  else if (event.key === NOTES_KEY) view.syncFromStorage();
});
setUpThemeSwitch();
setUpExportSheet({ locale, store, shownMonth: view.shown });
