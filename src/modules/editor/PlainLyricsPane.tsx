import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@mui/material';
import type { LyricLine } from '../../types';
import { Icon } from '../../components/icons/Icon';
import { EmptyState } from '../../components/EmptyState';
import { linesToText } from '../../lib/plain';
import { isLrcText } from '../../lib/lrc';
import { PaneRoot, PaneScrollArea } from './Pane.styles';
import { Spacer } from './TimedLyricsPane.styles';
import { PaneHeader } from './PaneHeader';
import { useFollowedLine } from './useFollowedLine';
import {
  BreakHint,
  EmptyOverlay,
  Editor,
  GutterNumber,
  LineRow,
  Mirror,
  MirrorText,
  MirrorWrapper,
} from './PlainLyricsPane.styles';

interface Props {
  lines: LyricLine[];
  hoveredIndex: number | null;
  activeIndex: number;
  nextIndex: number;
  onChange: (value: string) => void;
  onPasteLrc: (text: string) => void;
  onAddLyrics: () => void;
}

function lineCountLabel(count: number): string | undefined {
  if (count === 0) {
    return undefined;
  }
  return `${count} ${count === 1 ? 'line' : 'lines'}`;
}

function keepRowInView(container: HTMLElement, row: HTMLElement): void {
  const top = row.offsetTop;
  const bottom = top + row.offsetHeight;
  const viewTop = container.scrollTop;
  const viewBottom = viewTop + container.clientHeight;
  if (top < viewTop) {
    container.scrollTo({ top: Math.max(top - 8, 0), behavior: 'smooth' });
    return;
  }
  if (bottom > viewBottom) {
    container.scrollTo({ top: bottom - container.clientHeight + 8, behavior: 'smooth' });
  }
}

export function PlainLyricsPane({
  lines,
  hoveredIndex,
  activeIndex,
  nextIndex,
  onChange,
  onPasteLrc,
  onAddLyrics,
}: Props) {
  const value = useMemo(() => linesToText(lines), [lines]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [focused, setFocused] = useState(false);

  const scrollToLine = useCallback((index: number) => {
    const row = scrollRef.current?.querySelector<HTMLElement>(`[data-line="${index}"]`);
    row?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, []);
  useFollowedLine(nextIndex, activeIndex, scrollToLine);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container || hoveredIndex === null) {
      return;
    }
    const row = container.querySelector<HTMLElement>(`[data-line="${hoveredIndex}"]`);
    if (row) {
      keepRowInView(container, row);
    }
  }, [hoveredIndex]);

  return (
    <PaneRoot>
      <PaneHeader title="Lyrics" meta={lineCountLabel(lines.length)}>
        <Spacer />
        <Button
          variant="text"
          color="inherit"
          startIcon={<Icon name="add" />}
          onClick={onAddLyrics}
        >
          Add lyrics
        </Button>
      </PaneHeader>
      <PaneScrollArea ref={scrollRef} data-testid="plain-scroll">
        {lines.length === 0 && !focused && (
          // Covers the (still reachable) editor until the first keystroke, so an empty project
          // reads as a clear next step rather than a blank field.
          <EmptyOverlay>
            <EmptyState
              icon="edit"
              title="No lyrics yet"
              description="Add them from tags, a file, LRCLIB, or type them in."
              action={{ label: 'Add lyrics', onClick: onAddLyrics }}
            />
          </EmptyOverlay>
        )}
        <MirrorWrapper>
          <Mirror aria-hidden>
            {lines.map((line, index) => {
              const isActive = index === activeIndex;
              // The trailing empty line is just the caret waiting for the next one.
              const showBreakHint =
                line.text.trim() === '' && !(focused && index === lines.length - 1);
              return (
                <LineRow
                  key={line.id}
                  data-line={index}
                  $hovered={index === hoveredIndex}
                  $active={isActive}
                  $next={index === nextIndex}
                >
                  <GutterNumber $active={isActive}>{index + 1}</GutterNumber>
                  <MirrorText>
                    {showBreakHint ? <BreakHint>Instrumental break</BreakHint> : line.text}
                  </MirrorText>
                </LineRow>
              );
            })}
          </Mirror>
          <Editor
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onPaste={(event) => {
              const data = event.clipboardData;
              const text = data.getData('text/plain') || data.getData('text');
              if (isLrcText(text)) {
                event.preventDefault();
                onPasteLrc(text);
              }
            }}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            spellCheck={false}
            data-lyrics-editor
            placeholder="Type or paste the lyrics here, one line per line…"
          />
        </MirrorWrapper>
      </PaneScrollArea>
    </PaneRoot>
  );
}
