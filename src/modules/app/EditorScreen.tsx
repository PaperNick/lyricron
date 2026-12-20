import { useMemo } from 'react';
import type { LinePulse, LyricLine, MobileTab } from '../../types';
import type { AnnotationStore } from '../editor/useAnnotationStore';
import type { LineSelection } from '../editor/useLineSelection';
import type { AudioPlayer } from '../player/useAudioPlayer';
import { PlainLyricsPane } from '../editor/PlainLyricsPane';
import { TimedLyricsPane } from '../editor/TimedLyricsPane';
import { TransportBar } from '../player/TransportBar';
import {
  ContentInner,
  DesktopGrid,
  MobileLayout,
  MobileTab as MobileTabButton,
  MobileTabs,
  PaneArea,
} from '../../App.styles';

interface Props {
  isMobile: boolean;
  mobileTab: MobileTab;
  onMobileTabChange: (tab: MobileTab) => void;
  lines: LyricLine[];
  timedLines: LyricLine[];
  hoveredIndex: number | null;
  activeIndex: number;
  nextIndex: number;
  pulse: LinePulse | null;
  canAnnotate: boolean;
  annotateHint: string;
  isDecoding: boolean;
  store: AnnotationStore;
  player: AudioPlayer;
  selection: LineSelection;
  onShiftLine: (index: number, delta: number) => void;
  onSeekLine: (index: number) => void;
  onSetTimeToNow: (index: number) => void;
  onShiftSelection: (delta: number) => void;
  onAlignSelection: () => void;
  onClearSelectionTimes: () => void;
  onHoverLine: (index: number | null) => void;
  onPasteLrc: (text: string) => void;
  onAnnotate: () => void;
  onJumpLine: (direction: 1 | -1) => void;
  onAddLyrics: () => void;
  onOpenLine: (index: number) => void;
  onOpenPlayback: () => void;
}

export function EditorScreen({
  isMobile,
  mobileTab,
  onMobileTabChange,
  lines,
  timedLines,
  hoveredIndex,
  activeIndex,
  nextIndex,
  pulse,
  canAnnotate,
  annotateHint,
  isDecoding,
  store,
  player,
  selection,
  onShiftLine,
  onSeekLine,
  onSetTimeToNow,
  onShiftSelection,
  onAlignSelection,
  onClearSelectionTimes,
  onHoverLine,
  onPasteLrc,
  onAnnotate,
  onJumpLine,
  onAddLyrics,
  onOpenLine,
  onOpenPlayback,
}: Props) {
  const plainPane = (
    <PlainLyricsPane
      lines={lines}
      hoveredIndex={hoveredIndex}
      activeIndex={activeIndex}
      nextIndex={nextIndex}
      onChange={store.setText}
      onPasteLrc={onPasteLrc}
      onAddLyrics={onAddLyrics}
    />
  );

  const renderTimedPane = (forcedView?: 'edit' | 'preview') => (
    <TimedLyricsPane
      forcedView={forcedView}
      lines={lines}
      nextIndex={nextIndex}
      activeIndex={activeIndex}
      pulse={pulse}
      canSetTime={player.hasStarted}
      selection={selection}
      onEditTime={store.setTime}
      onClearTime={store.clearTime}
      onShift={onShiftLine}
      onSeekLine={onSeekLine}
      onSetTimeToNow={onSetTimeToNow}
      onOpenLine={onOpenLine}
      onAddLyrics={onAddLyrics}
      onShiftSelection={onShiftSelection}
      onAlignSelection={onAlignSelection}
      onClearSelectionTimes={onClearSelectionTimes}
      onSeek={player.seek}
      getTime={player.getTime}
      subscribeTime={player.subscribeTime}
      onHoverLine={onHoverLine}
    />
  );

  const nextIsBreak = nextIndex !== -1 && lines[nextIndex].text.trim() === '';
  const nextLineText =
    nextIndex === -1 ? null : nextIsBreak ? 'Instrumental break' : lines[nextIndex].text;
  const markers = useMemo(() => timedLines.map((line) => line.time as number), [timedLines]);

  return (
    <ContentInner>
      {isMobile ? (
        <MobileLayout>
          <MobileTabs
            value={mobileTab}
            onChange={(_, value: MobileTab) => onMobileTabChange(value)}
            variant="fullWidth"
          >
            <MobileTabButton value="lyrics" label="Lyrics" />
            <MobileTabButton value="timing" label="Timing" />
            <MobileTabButton value="preview" label="Preview" />
          </MobileTabs>
          <PaneArea>
            {mobileTab === 'lyrics'
              ? plainPane
              : renderTimedPane(mobileTab === 'preview' ? 'preview' : 'edit')}
          </PaneArea>
        </MobileLayout>
      ) : (
        <DesktopGrid>
          {plainPane}
          {renderTimedPane()}
        </DesktopGrid>
      )}
      <TransportBar
        isPlaying={player.isPlaying}
        disabled={isDecoding}
        canAnnotate={canAnnotate}
        annotateHint={annotateHint}
        isDecoding={isDecoding}
        nextLineText={nextLineText}
        nextLineIsBreak={nextIsBreak}
        isEmpty={lines.length === 0}
        getTime={player.getTime}
        subscribeTime={player.subscribeTime}
        duration={player.duration}
        markers={markers}
        onOpenPlayback={onOpenPlayback}
        onToggle={player.toggle}
        onAnnotate={onAnnotate}
        onSeek={player.seek}
        onPrevLine={() => onJumpLine(-1)}
        onNextLine={() => onJumpLine(1)}
      />
    </ContentInner>
  );
}
