import { useCallback, useEffect, useRef, useState } from 'react';
import type { LinePulse } from '../types';
import { duration } from '../theme/motion';

export interface LinePulseController {
  pulse: LinePulse | null;
  triggerPulse: (indices: number[]) => void;
}

/**
 * Tracks the short-lived highlight shown on timestamps after their times change.
 * Repeated triggers restart the timeout, and unmounting clears it safely.
 */
export function useLinePulse(): LinePulseController {
  const [pulse, setPulse] = useState<LinePulse | null>(null);
  const timerRef = useRef<number | undefined>(undefined);

  const triggerPulse = useCallback((indices: number[]) => {
    if (indices.length === 0) {
      return;
    }
    setPulse((current) => ({
      indices,
      nonce: (current?.nonce ?? 0) + 1,
    }));
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setPulse(null), duration.timestampPulse);
  }, []);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  return { pulse, triggerPulse };
}
