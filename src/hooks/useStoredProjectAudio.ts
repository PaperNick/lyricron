import { useEffect, useState } from 'react';
import { loadStoredAudio } from '../lib/audioStorage';

interface StoredProjectAudio {
  checking: boolean;
  file: File | null;
}

interface StoredAudioResult {
  name: string;
  file: File | null;
}

async function loadMatchingStoredAudio(audioName: string): Promise<File | null> {
  try {
    const stored = await loadStoredAudio();
    return stored?.name === audioName ? stored : null;
  } catch {
    // Storage can be unavailable; the project then asks for the file again.
    return null;
  }
}

/**
 * Looks the saved project's audio up in IndexedDB on load. Nothing is opened automatically: the
 * start screen offers it as "Reopen", so a refresh lands on the start screen like a fresh visit.
 */
export function useStoredProjectAudio(audioName: string | null): StoredProjectAudio {
  const [result, setResult] = useState<StoredAudioResult | null>(null);

  useEffect(() => {
    if (audioName === null) {
      return;
    }
    let active = true;
    void loadMatchingStoredAudio(audioName).then((file) => {
      if (active) {
        setResult({ name: audioName, file });
      }
    });
    return () => {
      active = false;
    };
  }, [audioName]);

  if (audioName === null) {
    return { checking: false, file: null };
  }
  if (result?.name !== audioName) {
    return { checking: true, file: null };
  }
  return { checking: false, file: result.file };
}
