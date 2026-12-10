import { monthKeyPrefix, type YearMonth } from './month-grid';

export const NOTES_KEY = 'calendar:v1';
export const SAVE_DELAY_MS = 350;

export type Notes = Record<string, string>;

export interface NoteStore {
  note: (key: string) => string;
  countIn: (month: YearMonth) => number;
  write: (key: string, text: string) => boolean;
  flush: () => void;
  onSave: (listener: (saved: boolean) => void) => void;
  reload: () => void;
  reloadAfterClear: () => void;
}

const isBlank = (text: string) => text.trim() === '';

export const sameNote = (text: string, note: string) =>
  text === note || (isBlank(text) && isBlank(note));

const textTypedOver = (shownText: string, typedText: string) => {
  const before = Array.from(shownText);
  const after = Array.from(typedText);
  const shorterLength = Math.min(before.length, after.length);
  let keptAtStart = 0;
  while (
    keptAtStart < shorterLength &&
    before[keptAtStart] === after[keptAtStart]
  )
    keptAtStart++;
  let keptAtEnd = 0;
  while (
    keptAtEnd < shorterLength - keptAtStart &&
    before[before.length - 1 - keptAtEnd] ===
      after[after.length - 1 - keptAtEnd]
  )
    keptAtEnd++;
  return after.slice(keptAtStart, after.length - keptAtEnd).join('');
};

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

const hasStoredNotes = (storage: Storage | undefined) => {
  try {
    return storage?.getItem(NOTES_KEY) != null;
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
  let notesWereStored = hasStoredNotes(storage) ?? false;
  let clearsAwaitingEvent = 0;

  const dropEdits = () => {
    editedDays.clear();
    clearTimeout(pending);
    pending = undefined;
  };

  const forgetIfCleared = () => {
    const stored = hasStoredNotes(storage);
    if (stored === undefined) return false;
    const cleared = notesWereStored && !stored;
    notesWereStored = stored;
    if (!cleared) return false;
    notes = {};
    dropEdits();
    clearsAwaitingEvent++;
    return true;
  };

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

  const saveEdits = () => {
    notes = storedWithEdits();
    const saved = writeNotes(storage, notes);
    if (saved) {
      editedDays.clear();
      notesWereStored = true;
    }
    return saved;
  };

  const persist = () => {
    pending = undefined;
    const saved = !forgetIfCleared() && saveEdits();
    for (const listener of listeners) listener(saved);
  };

  return {
    note: (key) => notes[key] ?? '',
    countIn: (month) => {
      const prefix = monthKeyPrefix(month);
      return Object.keys(notes).filter((key) => key.startsWith(prefix)).length;
    },
    write: (key, text) => {
      const shownBeforeClear = notes[key] ?? '';
      const cleared = forgetIfCleared();
      const typed = cleared ? textTypedOver(shownBeforeClear, text) : text;
      if (isBlank(typed)) delete notes[key];
      else notes[key] = typed;
      editedDays.add(key);
      clearTimeout(pending);
      pending = setTimeout(persist, delay);
      return cleared;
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
      if (!forgetIfCleared()) notes = storedWithEdits();
    },
    reloadAfterClear: () => {
      if (hasStoredNotes(storage) === undefined) return;
      forgetIfCleared();
      if (clearsAwaitingEvent > 0) clearsAwaitingEvent--;
      else {
        notes = {};
        dropEdits();
      }
      notes = storedWithEdits();
    }
  };
};
