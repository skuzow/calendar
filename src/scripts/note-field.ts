import { sameNote } from '@/lib/note-store';

export const showNote = (field: HTMLTextAreaElement, note: string) => {
  if (!sameNote(field.value, note)) field.value = note;
};
