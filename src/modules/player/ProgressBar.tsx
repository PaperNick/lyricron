import { useMemo } from 'react';
import { formatClock } from '../../lib/time';
import { usePlaybackTime } from '../../hooks/usePlaybackClock';
import type { PlaybackClock } from '../../hooks/usePlaybackClock';
import { Duration, Root, Seek, Time } from './ProgressBar.styles';

interface Props extends PlaybackClock {
  duration: number;
  isDecoding: boolean;
  disabled: boolean;
  markers: number[];
  onSeek: (time: number) => void;
}

/** Display step: ~0.5% of the track per update, between 10 Hz and 2 Hz. */
const MIN_STEP_SECONDS = 0.1;
const MAX_STEP_SECONDS = 0.5;
const STEP_DIVISIONS = 200;

export function ProgressBar({
  getTime,
  subscribeTime,
  duration,
  isDecoding,
  disabled,
  markers,
  onSeek,
}: Props) {
  const step = Math.min(MAX_STEP_SECONDS, Math.max(MIN_STEP_SECONDS, duration / STEP_DIVISIONS));
  const currentTime = usePlaybackTime(getTime, subscribeTime, step);
  const marks = useMemo(() => markers.map((value) => ({ value })), [markers]);

  return (
    <Root direction="row" spacing={1.5}>
      <Time variant="caption">{formatClock(currentTime)}</Time>
      <Seek
        value={Math.min(currentTime, duration || 0)}
        max={duration || 1}
        step={0.01}
        disabled={disabled}
        onChange={(_, value) => onSeek(value as number)}
        marks={marks}
        aria-label="Seek"
      />
      <Duration variant="caption">{isDecoding ? 'Decoding…' : formatClock(duration)}</Duration>
    </Root>
  );
}
