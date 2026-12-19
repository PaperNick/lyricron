import { useEffect } from 'react';
import type { LyricLine } from '../types';
import { saveProject } from '../lib/storage';

const SAVE_DEBOUNCE_MS = 400;

/**
 * Persists the project (debounced) so a refresh does not lose the work.
 * Set `enabled` to false while restoring to avoid overwriting saved state.
 */
export function useProjectPersistence(
  lines: LyricLine[],
  audioName: string | null,
  enabled = true,
) {
  useEffect(() => {
    if (!enabled) {
      return;
    }

    const persist = () => saveProject({ audioName, lines });
    const timeout = window.setTimeout(persist, SAVE_DEBOUNCE_MS);
    // Flush synchronously on refresh/close so edits inside the debounce window survive.
    window.addEventListener('pagehide', persist);
    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener('pagehide', persist);
    };
  }, [lines, audioName, enabled]);
}
