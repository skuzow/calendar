export const en = {
  title: 'Calendar',
  description:
    'A monthly calendar you write in place and share as an image. Your Notes stay in your browser.',
  ogLocale: 'en_US',
  ogImageAlt: 'Calendar. Write in each day. Share the month as an image.',
  home: 'Calendar',
  monthGrid: 'Month',
  footer: 'Notes stay only in this browser.',
  language: 'Language',
  theme: 'Theme',
  lightTheme: 'Light theme',
  darkTheme: 'Dark theme',
  dayNotes: (fullDate: string, year: number) =>
    `Notes for ${fullDate}, ${year}`,
  noteCount: (count: number) =>
    count === 0 ? 'No notes' : count === 1 ? '1 note' : `${count} notes`,
  saved: 'Saved',
  share: 'Share',
  shareMonth: (month: string, year: number) => `Share ${month} ${year}`,
  monthImage: (month: string, year: number) =>
    `Image of ${month} ${year} with its notes`,
  imageFormat: 'PNG 1920 × 1080',
  download: 'Download',
  close: 'Close',
  imageDownloaded: 'Image downloaded',
  copy: 'Copy',
  shareFile: 'Share…',
  imageCopied: 'Image copied',
  imageShared: 'Image shared',
  shareFailed: 'Couldn’t share. Try downloading it.',
  copyFailed: 'This browser can’t copy images. Download it instead.',
  dayChoice: (fullDate: string, year: number, noted: boolean) =>
    `${fullDate}, ${year}${noted ? ', with a note' : ''}`,
  monthNotes: 'This month',
  noMonthNotes: 'Tap a day to write.',
  today: 'Today',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  month: 'Month',
  year: 'Year',
  notifications: 'Notifications',
  pageNotFound: 'Page not found',
  noPageHere: 'There is no page at this address.',
  backToCalendar: 'Back to the calendar'
};

export type Dictionary = typeof en;
