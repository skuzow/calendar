import { monthKeyPrefix, type YearMonth } from './month-grid';

export const NOTES_KEY = 'calendar:v1';
export const SAVE_DELAY_MS = 350;

export type Notes = Record<string, string>;

export interface NoteStore {
  note: (key: string) => string;
  countIn: (month: YearMonth) => number;
  write: (key: string, text: string) => void;
  flush: () => void;
  onSave: (listener: () => void) => void;
  reload: (keep?: string) => void;
}

const isBlank = (text: string) => text.trim() === '';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const readNotes = (storage: Storage | undefined): Notes => {
  try {
    const parsed: unknown = JSON.parse(storage?.getItem(NOTES_KEY) ?? '{}');
    if (!isRecord(parsed)) return {};
    return Object.fromEntries(
      Object.entries(parsed).filter(
        (entry): entry is [string, string] =>
          typeof entry[1] === 'string' && !isBlank(entry[1])
      )
    );
  } catch {
    return {};
  }
};

export const createNoteStore = (
  storage: Storage | undefined,
  delay = SAVE_DELAY_MS
): NoteStore => {
  let notes = readNotes(storage);
  const listeners: (() => void)[] = [];
  let pending: ReturnType<typeof setTimeout> | undefined;

  const persist = () => {
    pending = undefined;
    try {
      storage?.setItem(NOTES_KEY, JSON.stringify(notes));
    } catch {
      return;
    }
    for (const listener of listeners) listener();
  };

  return {
    note: (key) => notes[key] ?? '',
    countIn: (month) => {
      const prefix = monthKeyPrefix(month);
      return Object.keys(notes).filter((key) => key.startsWith(prefix)).length;
    },
    write: (key, text) => {
      if (isBlank(text)) delete notes[key];
      else notes[key] = text;
      clearTimeout(pending);
      pending = setTimeout(persist, delay);
    },
    flush: () => {
      if (pending === undefined) return;
      clearTimeout(pending);
      persist();
    },
    onSave: (listener) => {
      listeners.push(listener);
    },
    reload: (keep) => {
      const typed = keep === undefined ? undefined : notes[keep];
      notes = readNotes(storage);
      if (keep === undefined) return;
      if (typed === undefined) delete notes[keep];
      else notes[keep] = typed;
    }
  };
};
