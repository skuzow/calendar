import type { Dictionary } from './en';

export const es: Dictionary = {
  title: 'Calendar',
  description:
    'Un calendario mensual que escribes en el sitio y compartes como imagen. Tus notas se quedan en tu navegador.',
  ogLocale: 'es_ES',
  ogImageAlt: 'Calendar. Escribe en cada día. Comparte el mes como imagen.',
  home: 'Calendar',
  monthGrid: 'Mes',
  storedInBrowser: 'Se guarda en este navegador',
  language: 'Idioma',
  theme: 'Tema',
  lightTheme: 'Tema claro',
  darkTheme: 'Tema oscuro',
  dayNote: (fullDate: string, year: number) =>
    `Nota del ${fullDate} de ${year}`,
  noteCount: (count: number) => {
    if (count === 0) return 'Sin notas';
    if (count === 1) return '1 nota';
    return `${count} notas`;
  },
  saved: 'Guardado',
  share: 'Compartir',
  shareMonth: (month: string, year: number) => `Compartir ${month} ${year}`,
  monthImage: (month: string, year: number) =>
    `Imagen de ${month} ${year} con sus notas`,
  imageFormat: 'PNG 1920 × 1080',
  download: 'Descargar',
  close: 'Cerrar',
  imageDownloaded: (fileName: string) => ({
    title: 'Imagen descargada',
    description: fileName
  }),
  imageDownloadedOnPhone: {
    title: 'Imagen descargada',
    description: 'Está en Fotos o en Descargas.'
  },
  copy: 'Copiar',
  shareFile: 'Compartir',
  imageCopied: {
    title: 'Imagen copiada',
    description: 'Pégala donde quieras.'
  },
  imageShared: (month: string, year: number) => ({
    title: 'Imagen compartida',
    description: `${month} ${year}`
  }),
  imageFailed: {
    title: 'No se pudo crear la imagen',
    description: 'Inténtalo de nuevo.'
  },
  shareFailed: {
    title: 'No se pudo compartir',
    description: 'Prueba a descargarla.'
  },
  copyFailed: {
    title: 'No se pudo copiar',
    description: 'El navegador no deja copiar imágenes. Descárgala.'
  },
  dayChoice: (fullDate: string, year: number, noted: boolean) =>
    `${fullDate} de ${year}${noted ? ', con nota' : ''}`,
  monthNotes: 'Este mes',
  noMonthNotes: 'Toca un día para escribir.',
  today: 'Hoy',
  previousMonth: 'Mes anterior',
  nextMonth: 'Mes siguiente',
  month: 'Mes',
  year: 'Año',
  previousYear: 'Año anterior',
  nextYear: 'Año siguiente',
  chooseMonth: 'Elegir mes',
  monthChoice: (month: string, year: number) => `${month} ${year}`,
  notifications: 'Notificaciones',
  pageNotFound: 'Página no encontrada',
  noPageHere: 'No hay ninguna página en esta dirección.',
  backToCalendar: 'Volver al calendario'
};
