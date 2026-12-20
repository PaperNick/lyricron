import { useCallback } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { LinePulseDirection, LyricLine, MobileTab } from '../../types';
import type { AnnotationStore } from './useAnnotationStore';

const RESTART_THRESHOLD_SECONDS = 1;
const SEEK_EPSILON_SECONDS = 0.05;

function lastTimedIndex(lines: LyricLine[]): number {
  return lines.findLastIndex((line) => line.time !== null);
}

interface LineActionsOptions {
  store: AnnotationStore;
  nextIndex: number;
  previousTime: number;
  hasStarted: boolean;
  isPlaying: boolean;
  isMobile: boolean;
  getTime: () => number;
  seek: (time: number) => void;
  togglePlay: () => void;
  triggerPulse: (indices: number[], direction: LinePulseDirection) => void;
  setMobileTab: Dispatch<SetStateAction<MobileTab>>;
}

export interface LineActions {
  annotate: () => void;
  setTimeToNow: (index: number) => void;
  shiftLine: (index: number, delta: number) => void;
  shiftLast: (delta: number) => void;
  deleteLastTime: () => void;
  jumpTimedLine: (direction: 1 | -1) => void;
  seekToLine: (index: number) => void;
  playFromLine: (index: number) => void;
}

/**
 * Per-line timing actions: annotating, nudging, jumping between timed lines and
 * playing from a line. Kept out of the app shell so it only wires UI state.
 */
export function useLineActions({
  store,
  nextIndex,
  previousTime,
  hasStarted,
  isPlaying,
  isMobile,
  getTime,
  seek,
  togglePlay,
  triggerPulse,
  setMobileTab,
}: LineActionsOptions): LineActions {
  const annotate = useCallback(() => {
    if (nextIndex === -1 || !hasStarted) {
      return;
    }
    const time = getTime();
    if (time <= previousTime) {
      return;
    }
    store.setTime(nextIndex, time);
    // Show the stamp land, but don't pull the user out of the Preview tab.
    if (isMobile) {
      setMobileTab((tab) => (tab === 'lyrics' ? 'timing' : tab));
    }
  }, [nextIndex, hasStarted, getTime, previousTime, store, isMobile, setMobileTab]);

  const setTimeToNow = useCallback(
    (index: number) => {
      if (!hasStarted) {
        return;
      }
      store.setTime(index, getTime());
      triggerPulse([index], 'now');
    },
    [hasStarted, getTime, store, triggerPulse],
  );

  const shiftLine = useCallback(
    (index: number, delta: number) => {
      const time = store.lines[index]?.time;
      if (time === null || time === undefined) {
        return;
      }
      const next = Math.max(0, time + delta);
      if (next === time) {
        return;
      }
      store.setTime(index, next);
      triggerPulse([index], delta < 0 ? 'earlier' : 'later');
      // Keep the playhead on the line when a nudge pushes it past it.
      const current = getTime();
      if (time <= current && next > current) {
        seek(next);
      }
    },
    [store, getTime, seek, triggerPulse],
  );

  const shiftLast = useCallback(
    (delta: number) => {
      const index = lastTimedIndex(store.lines);
      if (index !== -1) {
        shiftLine(index, delta);
      }
    },
    [store.lines, shiftLine],
  );

  const deleteLastTime = useCallback(() => {
    const index = lastTimedIndex(store.lines);
    if (index !== -1) {
      store.clearTime(index);
    }
  }, [store]);

  const jumpTimedLine = useCallback(
    (direction: 1 | -1) => {
      const times = store.lines
        .filter((line) => line.time !== null)
        .map((line) => line.time as number);
      if (times.length === 0) {
        return;
      }

      const current = getTime();
      if (direction > 0) {
        const next = times.find((time) => time > current + SEEK_EPSILON_SECONDS);
        if (next !== undefined) {
          seek(next);
        }
        return;
      }

      // Find the line currently playing (the last one that started at or before now).
      let currentLineIndex = -1;
      for (let lineIndex = 0; lineIndex < times.length; lineIndex++) {
        if (times[lineIndex] <= current + SEEK_EPSILON_SECONDS) {
          currentLineIndex = lineIndex;
        } else {
          break;
        }
      }

      if (currentLineIndex < 0) {
        seek(0);
        return;
      }

      // Just after a line started -> go to the previous line; otherwise restart it.
      const nearLineStart = current - times[currentLineIndex] < RESTART_THRESHOLD_SECONDS;
      const targetIndex = nearLineStart ? currentLineIndex - 1 : currentLineIndex;
      seek(targetIndex >= 0 ? times[targetIndex] : 0);
    },
    [store.lines, getTime, seek],
  );

  const seekToLine = useCallback(
    (index: number) => {
      const time = store.lines[index]?.time;
      if (time !== null && time !== undefined) {
        seek(time);
      }
    },
    [store.lines, seek],
  );

  const playFromLine = useCallback(
    (index: number) => {
      seekToLine(index);
      if (!isPlaying) {
        togglePlay();
      }
    },
    [seekToLine, isPlaying, togglePlay],
  );

  return {
    annotate,
    setTimeToNow,
    shiftLine,
    shiftLast,
    deleteLastTime,
    jumpTimedLine,
    seekToLine,
    playFromLine,
  };
}
