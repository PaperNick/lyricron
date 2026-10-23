import { useCallback, useEffect, useRef, useState } from 'react';

const COPIED_FEEDBACK_MS = 1500;

/**
 * Tracks the short-lived "copied" state used to flash a confirmation icon.
 * Repeated triggers restart the timeout, and unmounting clears it safely.
 */
export function useCopiedFeedback(durationMs = COPIED_FEEDBACK_MS) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      window.clearTimeout(timerRef.current);
    };
  }, []);

  const markCopied = useCallback(() => {
    // The copy promise may resolve after the pane has been unmounted.
    if (!isMountedRef.current) {
      return;
    }
    setCopied(true);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), durationMs);
  }, [durationMs]);

  return { copied, markCopied };
}
