import { useEffect, useState } from 'react';
import { loadStoredAudio } from '../lib/audioStorage';
import { useLatest } from './useLatest';

/**
 * Restores the saved audio blob from IndexedDB on load and hands it to
 * `onRestore` when it still matches the saved project's audio file.
 * Returns true while the restore check is still pending.
 */
export function useRestoreProjectAudio(
  audioName: string | null,
  onRestore: (file: File) => void,
): boolean {
  const [restoredAudioName, setRestoredAudioName] = useState<string | null>(null);
  const onRestoreRef = useLatest(onRestore);
  const isRestoring = audioName !== null && restoredAudioName !== audioName;

  useEffect(() => {
    if (audioName === null) {
      return;
    }

    let cancelled = false;
    void (async () => {
      try {
        const file = await loadStoredAudio();
        if (cancelled || file?.name !== audioName) {
          return;
        }
        onRestoreRef.current(file);
      } finally {
        if (!cancelled) {
          setRestoredAudioName(audioName);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [audioName, onRestoreRef]);

  return isRestoring;
}
