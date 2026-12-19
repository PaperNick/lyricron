const DB_NAME = 'lyricron';
const DB_VERSION = 1;
const STORE_NAME = 'project-audio';
const AUDIO_KEY = 'current';

/** Avoid filling the browser's storage with very large media files. */
export const MAX_STORED_AUDIO_BYTES = 50 * 1024 * 1024;
const STORAGE_SAFETY_MARGIN_BYTES = 5 * 1024 * 1024;

export type SaveStoredAudioResult = 'stored' | 'too-large' | 'insufficient-space';

export function canStoreAudio(file: Blob): boolean {
  return file.size <= MAX_STORED_AUDIO_BYTES;
}

async function hasStorageSpace(fileSize: number): Promise<boolean> {
  try {
    const estimate = await navigator.storage?.estimate?.();
    if (!estimate) {
      return true;
    }
    const { quota, usage } = estimate;
    if (typeof quota !== 'number' || typeof usage !== 'number') {
      return true;
    }
    return quota - usage >= fileSize + STORAGE_SAFETY_MARGIN_BYTES;
  } catch {
    // If the estimate is unavailable, let the write attempt decide.
    return true;
  }
}

interface StoredAudioRecord {
  blob: Blob;
  name: string;
  type: string;
  lastModified: number;
}

let dbPromise: Promise<IDBDatabase> | null = null;
let operationQueue: Promise<void> = Promise.resolve();

/** Serializes database operations so clears cannot overtake earlier saves. */
function enqueue<T>(operation: () => Promise<T>): Promise<T> {
  const result = operationQueue.then(() => operation());
  operationQueue = result.then(
    () => undefined,
    () => undefined,
  );
  return result;
}

async function openDatabase(): Promise<IDBDatabase> {
  if (dbPromise) {
    return dbPromise;
  }
  if (!('indexedDB' in globalThis)) {
    throw new Error('IndexedDB is unavailable');
  }

  const opening = new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      resolve(db);
    };
    request.onerror = () => {
      reject(request.error ?? new Error('Could not open IndexedDB'));
    };
  });

  dbPromise = opening;
  try {
    return await opening;
  } catch (error) {
    dbPromise = null;
    throw error;
  }
}

async function withStore(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => void,
): Promise<void> {
  const db = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, mode);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () =>
      reject(transaction.error ?? new Error('IndexedDB transaction failed'));
    transaction.onabort = () =>
      reject(transaction.error ?? new Error('IndexedDB transaction aborted'));
    action(transaction.objectStore(STORE_NAME));
  });
}

function isStoredAudioRecord(value: unknown): value is StoredAudioRecord {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const record = value as Partial<StoredAudioRecord>;
  return (
    record.blob instanceof Blob &&
    typeof record.name === 'string' &&
    typeof record.type === 'string' &&
    typeof record.lastModified === 'number'
  );
}

async function readAudioRecord(): Promise<unknown> {
  const db = await openDatabase();
  return new Promise<unknown>((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const request = transaction.objectStore(STORE_NAME).get(AUDIO_KEY);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Could not read audio'));
    transaction.onerror = () => reject(transaction.error ?? new Error('Could not read audio'));
    transaction.onabort = () => reject(transaction.error ?? new Error('Audio read was aborted'));
  });
}

async function deleteStoredRecord(): Promise<void> {
  try {
    await withStore('readwrite', (store) => {
      store.delete(AUDIO_KEY);
    });
  } catch {
    // Nothing to clear when IndexedDB is unavailable or clearing fails.
  }
}

/**
 * Saves the current project's audio file so a refresh can reopen it. If the
 * file cannot be stored, any previously stored audio is removed so a stale
 * file cannot be restored for the new project.
 */
export async function saveStoredAudio(file: File): Promise<SaveStoredAudioResult> {
  if (!canStoreAudio(file)) {
    await clearStoredAudio();
    return 'too-large';
  }

  return enqueue(async () => {
    if (!(await hasStorageSpace(file.size))) {
      await deleteStoredRecord();
      return 'insufficient-space';
    }

    const record: StoredAudioRecord = {
      blob: file,
      name: file.name,
      type: file.type,
      lastModified: file.lastModified,
    };
    try {
      await withStore('readwrite', (store) => {
        store.put(record, AUDIO_KEY);
      });
      return 'stored';
    } catch (error) {
      await deleteStoredRecord();
      throw error;
    }
  });
}

/** Loads the saved audio file, or null when none is stored or storage fails. */
export async function loadStoredAudio(): Promise<File | null> {
  try {
    const record = await enqueue(readAudioRecord);
    if (!isStoredAudioRecord(record)) {
      return null;
    }
    return new File([record.blob], record.name, {
      type: record.type,
      lastModified: record.lastModified,
    });
  } catch {
    return null;
  }
}

/** Removes the saved audio. Storage failures are ignored (private mode, etc.). */
export function clearStoredAudio(): Promise<void> {
  return enqueue(deleteStoredRecord);
}
