import type { Locale } from '@/i18n';
import { createNoteStore, NOTES_KEY } from '@/lib/note-store';
import { mountMonthView } from './month-view';
import { setUpShareSheet } from './share-sheet';
import { setUpThemeSwitch } from './theme-switch';
import './language-switch';

const browserStorage = () => {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
};

const now = new Date();
const today = {
  year: now.getFullYear(),
  month: now.getMonth() + 1,
  day: now.getDate()
};
const store = createNoteStore(browserStorage());
const locale = document.documentElement.lang as Locale;
const view = mountMonthView({ locale, store, today });

view.show(today);
window.addEventListener('pagehide', store.flush);
window.addEventListener('storage', (event) => {
  if (event.key === NOTES_KEY || event.key === null) view.syncFromStorage();
});
setUpThemeSwitch();
setUpShareSheet({ locale, store, shownMonth: view.shown });
