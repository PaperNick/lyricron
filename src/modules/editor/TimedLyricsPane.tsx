import { useState } from 'react';
import { ToggleButton } from '@mui/material';
import { EmptyState } from '../../components/EmptyState';
import type { LinePulse, LyricLine } from '../../types';
import type { LineSelection } from './useLineSelection';
import type { PlaybackClock } from '../../hooks/usePlaybackClock';
import { RawLyricsList } from './RawLyricsList';
import { PreviewPane } from './PreviewPane';
import { PaneRoot } from './Pane.styles';
import { PaneHeader } from './PaneHeader';
import { SelectionToolbar } from './SelectionToolbar';
import { SelectLinesMenu } from './SelectLinesMenu';
import { Spacer, ToggleGroup } from './TimedLyricsPane.styles';

type TabValue = 'edit' | 'preview';

/**
 * @property forcedView Pins the view (the narrow layout has a separate Preview tab) and hides the
 * Edit / Preview toggle.
 */
interface Props extends PlaybackClock {
  forcedView?: TabValue;
  lines: LyricLine[];
  nextIndex: number;
  activeIndex: number;
  pulse: LinePulse | null;
  canSetTime: boolean;
  selection: LineSelection;
  onEditTime: (index: number, time: number) => void;
  onClearTime: (index: number) => void;
  onShift: (index: number, delta: number) => void;
  onSeekLine: (index: number) => void;
  onSetTimeToNow: (index: number) => void;
  onOpenLine: (index: number) => void;
  onAddLyrics: () => void;
  onShiftSelection: (delta: number) => void;
  onAlignSelection: () => void;
  onClearSelectionTimes: () => void;
  onSeek: (time: number) => void;
  onHoverLine: (index: number | null) => void;
}

export function TimedLyricsPane({
  forcedView,
  lines,
  nextIndex,
  activeIndex,
  pulse,
  canSetTime,
  selection,
  onEditTime,
  onClearTime,
  onShift,
  onSeekLine,
  onSetTimeToNow,
  onOpenLine,
  onAddLyrics,
  onShiftSelection,
  onAlignSelection,
  onClearSelectionTimes,
  onSeek,
  getTime,
  subscribeTime,
  onHoverLine,
}: Props) {
  const [tab, setTab] = useState<TabValue>('edit');
  // Selecting lines is an edit-mode action; the remembered tab returns on Esc.
  const activeTab = selection.isSelecting ? 'edit' : (forcedView ?? tab);

  const renderBody = () => {
    if (activeTab !== 'edit') {
      return (
        <PreviewPane
          lines={lines}
          getTime={getTime}
          subscribeTime={subscribeTime}
          onSeek={onSeek}
          onAddLyrics={onAddLyrics}
        />
      );
    }
    if (lines.length === 0) {
      return (
        <EmptyState
          icon="clock"
          title="Nothing to time yet"
          description="Add lyrics, then press play and Annotate each line as it is sung."
          action={{ label: 'Add lyrics', onClick: onAddLyrics }}
        />
      );
    }
    return (
      <RawLyricsList
        lines={lines}
        nextIndex={nextIndex}
        activeIndex={activeIndex}
        pulse={pulse}
        canSetTime={canSetTime}
        selection={selection}
        onEditTime={onEditTime}
        onClearTime={onClearTime}
        onShift={onShift}
        onSeekLine={onSeekLine}
        onSetTimeToNow={onSetTimeToNow}
        onOpenLine={onOpenLine}
        onHoverLine={onHoverLine}
      />
    );
  };

  return (
    <PaneRoot>
      {selection.isSelecting ? (
        <SelectionToolbar
          count={selection.count}
          timedCount={selection.timedCount}
          canSetTime={canSetTime}
          onShift={onShiftSelection}
          onAlignToNow={onAlignSelection}
          onClearTimes={onClearSelectionTimes}
          onDeselect={selection.clear}
        />
      ) : (
        <PaneHeader title={activeTab === 'preview' ? 'Preview' : 'Timing'}>
          {activeTab === 'edit' && <SelectLinesMenu lines={lines} onSelect={selection.selectAll} />}
          <Spacer />
          {!forcedView && (
            <ToggleGroup
              size="small"
              exclusive
              value={tab}
              onChange={(_, value: TabValue | null) => {
                if (value) {
                  setTab(value);
                }
              }}
              aria-label="Timing view"
            >
              <ToggleButton value="edit" aria-label="Edit view">
                Edit
              </ToggleButton>
              <ToggleButton value="preview" aria-label="Preview view">
                Preview
              </ToggleButton>
            </ToggleGroup>
          )}
        </PaneHeader>
      )}

      {renderBody()}
    </PaneRoot>
  );
}
