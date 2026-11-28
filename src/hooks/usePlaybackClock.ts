import { useCallback, useRef, useSyncExternalStore } from 'react';
import type { LyricLine } from '../types';

export type TimeListener = () => void;

/** Read-only view of the playback clock, shared by the player and its consumers. */
export interface PlaybackClock {
  getTime: () => number;
  subscribeTime: (listener: TimeListener) => () => void;
}

/**
 * Subscriber registry for the playback clock. The clock changes every frame, so
 * keeping it out of React state avoids re-rendering the whole app at ~60 Hz.
 */
export function usePlaybackClockStore() {
  const listenersRef = useRef(new Set<TimeListener>());

  const notifyTime = useCallback(() => {
    for (const listener of listenersRef.current) {
      listener();
    }
  }, []);

  const subscribeTime = useCallback((listener: TimeListener) => {
    listenersRef.current.add(listener);
    return () => {
      listenersRef.current.delete(listener);
    };
  }, []);

  return { notifyTime, subscribeTime };
}

/** Position quantized to `stepSeconds`, so callers re-render only when it changes. */
export function usePlaybackTime(
  getTime: PlaybackClock['getTime'],
  subscribeTime: PlaybackClock['subscribeTime'],
  stepSeconds = 0.1,
): number {
  const getSnapshot = useCallback(() => {
    const time = getTime();
    if (!Number.isFinite(time)) {
      return 0;
    }
    return Math.floor(time / stepSeconds) * stepSeconds;
  }, [getTime, stepSeconds]);

  return useSyncExternalStore(subscribeTime, getSnapshot, getSnapshot);
}

/** Index of the line being played, or -1; re-renders only when it changes. */
export function usePlaybackActiveIndex(
  lines: LyricLine[],
  getTime: PlaybackClock['getTime'],
  subscribeTime: PlaybackClock['subscribeTime'],
): number {
  const getSnapshot = useCallback(() => {
    const time = getTime();
    return lines.findLastIndex((line) => line.time !== null && line.time <= time);
  }, [lines, getTime]);

  return useSyncExternalStore(subscribeTime, getSnapshot, getSnapshot);
}

/** Whether the playhead has passed `threshold`; re-renders only when it flips. */
export function usePlaybackReached(
  getTime: PlaybackClock['getTime'],
  subscribeTime: PlaybackClock['subscribeTime'],
  threshold: number,
  enabled: boolean,
): boolean {
  const getSnapshot = useCallback(() => {
    if (!enabled) {
      return false;
    }
    return getTime() > threshold;
  }, [enabled, getTime, threshold]);

  return useSyncExternalStore(subscribeTime, getSnapshot, getSnapshot);
}
