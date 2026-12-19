import { useEffect, useRef } from 'react';

interface FollowedIndices {
  nextIndex: number;
  activeIndex: number;
}

/**
 * Calls `onFollow` when the line to reveal in the lyric panes changes. When
 * both indices change together, the next untimed line wins; otherwise the
 * active playback line is followed, keeping both panes on the same line.
 */
export function useFollowedLine(
  nextIndex: number,
  activeIndex: number,
  onFollow: (index: number) => void,
): void {
  const previousRef = useRef<FollowedIndices | null>(null);

  useEffect(() => {
    const previous = previousRef.current;
    previousRef.current = { nextIndex, activeIndex };

    if (nextIndex >= 0 && nextIndex !== previous?.nextIndex) {
      onFollow(nextIndex);
      return;
    }

    if (activeIndex >= 0 && activeIndex !== previous?.activeIndex) {
      onFollow(activeIndex);
    }
  }, [nextIndex, activeIndex, onFollow]);
}
