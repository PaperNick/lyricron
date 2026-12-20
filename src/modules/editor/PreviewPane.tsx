import { useEffect, useMemo, useRef } from 'react';
import { EmptyState } from '../../components/EmptyState';
import type { LyricLine } from '../../types';
import { usePlaybackActiveIndex } from '../../hooks/usePlaybackClock';
import type { PlaybackClock } from '../../hooks/usePlaybackClock';
import { withoutTrailingBlankLines } from '../../lib/plain';
import { Line, Pane } from './PreviewPane.styles';

interface Props extends PlaybackClock {
  lines: LyricLine[];
  onSeek: (time: number) => void;
  onAddLyrics: () => void;
}

function centerLineInPane(container: HTMLElement, index: number): void {
  const element = container.querySelector<HTMLElement>(`[data-index="${index}"]`);
  if (!element) {
    return;
  }
  const containerRect = container.getBoundingClientRect();
  const lineRect = element.getBoundingClientRect();
  const delta = lineRect.top + lineRect.height / 2 - (containerRect.top + containerRect.height / 2);
  if (Math.abs(delta) <= 2) {
    return;
  }
  container.scrollTo({ top: Math.max(container.scrollTop + delta, 0), behavior: 'smooth' });
}

export function PreviewPane({ lines, getTime, subscribeTime, onSeek, onAddLyrics }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  // Use all lines here so a trailing end marker still dims the last visible lyric.
  const activeIndex = usePlaybackActiveIndex(lines, getTime, subscribeTime);
  const visibleLines = useMemo(() => withoutTrailingBlankLines(lines), [lines]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }
    // Before the first timestamp the wall rests on the first line.
    centerLineInPane(container, Math.max(activeIndex, 0));
  }, [activeIndex]);

  if (lines.length === 0) {
    return (
      <EmptyState
        icon="subtitles"
        title="Nothing to preview yet"
        description="Your lyrics show here, large, as they play. Add them to get started."
        action={{ label: 'Add lyrics', onClick: onAddLyrics }}
      />
    );
  }

  return (
    <Pane ref={containerRef} data-testid="preview-pane">
      {visibleLines.map((line, index) => {
        const isBlank = line.text.trim() === '';
        return (
          <Line
            key={line.id}
            data-index={index}
            $active={index === activeIndex}
            $past={index < activeIndex}
            $untimed={line.time === null}
            $dots={isBlank}
            {...(isBlank && { role: 'img', 'aria-label': 'Instrumental break' })}
            onClick={() => {
              if (line.time !== null) {
                onSeek(line.time);
              }
            }}
          >
            {isBlank ? (
              <>
                <i />
                <i />
                <i />
              </>
            ) : (
              line.text
            )}
          </Line>
        );
      })}
    </Pane>
  );
}
