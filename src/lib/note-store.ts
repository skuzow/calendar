import { monthKeyPrefix, type YearMonth } from './month-grid';

export const NOTES_KEY = 'calendar:v1';
export const SAVE_DELAY_MS = 350;

export type Notes = Record<string, string>;

export interface NoteStore {
  note: (key: string) => string;
  countIn: (month: YearMonth) => number;
  write: (key: string, text: string) => void;
  flush: () => void;
  onSave: (listener: (saved: boolean) => void) => void;
  reload: () => void;
}

const isBlank = (text: string) => text.trim() === '';

export const sameNote = (shown: string, note: string) =>
  shown === note || (isBlank(shown) && isBlank(note));

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const readNotes = (storage: Storage | undefined): Notes | undefined => {
  try {
    const parsed: unknown = JSON.parse(storage?.getItem(NOTES_KEY) ?? '{}');
    if (!isRecord(parsed)) return undefined;
    return Object.fromEntries(
      Object.entries(parsed).filter(
        (entry): entry is [string, string] =>
          typeof entry[1] === 'string' && !isBlank(entry[1])
      )
    );
  } catch {
    return undefined;
  }
};

const writeNotes = (storage: Storage | undefined, notes: Notes) => {
  if (!storage) return false;
  try {
    storage.setItem(NOTES_KEY, JSON.stringify(notes));
    return true;
  } catch {
    return false;
  }
};

export const createNoteStore = (
  storage: Storage | undefined,
  delay = SAVE_DELAY_MS
): NoteStore => {
  let notes = readNotes(storage) ?? {};
  const editedDays = new Set<string>();
  const listeners: ((saved: boolean) => void)[] = [];
  let pending: ReturnType<typeof setTimeout> | undefined;

  const storedWithEdits = () => {
    const stored = readNotes(storage);
    if (!stored) return notes;
    for (const key of editedDays) {
      const text = notes[key];
      if (text === undefined) delete stored[key];
      else stored[key] = text;
    }
    return stored;
  };

  const persist = () => {
    pending = undefined;
    notes = storedWithEdits();
    const saved = writeNotes(storage, notes);
    if (saved) editedDays.clear();
    for (const listener of listeners) listener(saved);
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
      editedDays.add(key);
      clearTimeout(pending);
      pending = setTimeout(persist, delay);
    },
    flush: () => {
      if (editedDays.size === 0) return;
      clearTimeout(pending);
      persist();
    },
    onSave: (listener) => {
      listeners.push(listener);
    },
    reload: () => {
      notes = storedWithEdits();
    }
  };
};
