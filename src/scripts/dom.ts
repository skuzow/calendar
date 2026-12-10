import { sameNote } from '@/lib/note-store';

export const required = <T extends Element>(
  selector: string,
  root: ParentNode = document
) => {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`Calendar page is missing ${selector}`);
  return element;
};

export const cloneTemplate = (template: HTMLTemplateElement) => {
  const copy = template.content.firstElementChild?.cloneNode(true);
  if (!(copy instanceof HTMLElement))
    throw new Error('Calendar page has an empty template');
  return copy;
};

export const showNote = (field: HTMLTextAreaElement, note: string) => {
  if (!sameNote(field.value, note)) field.value = note;
};
