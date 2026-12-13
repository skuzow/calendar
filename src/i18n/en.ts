export interface Message {
  title: string;
  description: string;
}

export const en = {
  title: 'Calendar',
  description:
    'A monthly calendar you write in place and share as an image. Your Notes stay in your browser.',
  ogLocale: 'en_US',
  ogImageAlt: 'Calendar. Write in each day. Share the month as an image.',
  home: 'Calendar',
  monthGrid: 'Month',
  storedInBrowser: 'Stored in this browser',
  language: 'Language',
  theme: 'Theme',
  lightTheme: 'Light theme',
  darkTheme: 'Dark theme',
  dayNote: (fullDate: string, year: number) => `Note for ${fullDate}, ${year}`,
  noteCount: (count: number) => {
    if (count === 0) return 'No notes';
    if (count === 1) return '1 note';
    return `${count} notes`;
  },
  saved: 'Saved',
  export: 'Export',
  exportMonth: (month: string, year: number) => `Export ${month} ${year}`,
  monthImage: (month: string, year: number) =>
    `Image of ${month} ${year} with its notes`,
  imageFormat: 'PNG 1920 × 1080',
  download: 'Download',
  close: 'Close',
  imageDownloaded: (fileName: string) => ({
    title: 'Image downloaded',
    description: fileName
  }),
  imageDownloadedOnPhone: {
    title: 'Image downloaded',
    description: 'It’s in Photos or Downloads.'
  },
  copy: 'Copy',
  shareFile: 'Share',
  imageCopied: { title: 'Image copied', description: 'Paste it anywhere.' },
  imageShared: (month: string, year: number) => ({
    title: 'Image shared',
    description: `${month} ${year}`
  }),
  imageFailed: { title: 'Couldn’t make the image', description: 'Try again.' },
  shareFailed: { title: 'Couldn’t share', description: 'Try downloading it.' },
  copyFailed: {
    title: 'Couldn’t copy',
    description: 'This browser can’t copy images. Download it instead.'
  },
  dayChoice: (fullDate: string, year: number, noted: boolean) =>
    `${fullDate}, ${year}${noted ? ', with a note' : ''}`,
  monthNotes: 'This month',
  noMonthNotes: 'Tap a day to write.',
  today: 'Today',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  month: 'Month',
  year: 'Year',
  previousYear: 'Previous year',
  nextYear: 'Next year',
  chooseMonth: 'Choose month',
  monthChoice: (month: string, year: number) => `${month} ${year}`,
  notifications: 'Notifications',
  pageNotFound: 'Page not found',
  noPageHere: 'There is no page at this address.',
  backToCalendar: 'Back to the calendar'
};

export type Dictionary = typeof en;
