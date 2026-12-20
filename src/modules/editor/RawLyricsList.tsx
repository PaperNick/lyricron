import { memo, useCallback } from 'react';
import type { MouseEvent, ReactElement } from 'react';
import { Tooltip } from '@mui/material';
import type { LinePulse, LyricLine } from '../../types';
import type { LineSelection } from './useLineSelection';
import type { SelectionGestures } from './useSelectionGestures';
import { TimestampInput } from './TimestampInput';
import { useIsMobile } from '../../hooks/useIsMobile';
import { useAutoHideScrollbar } from '../../hooks/useAutoHideScrollbar';
import { useSelectionGestures } from './useSelectionGestures';
import { useFollowedLine } from './useFollowedLine';
import { TooltipTarget } from '../../components/TooltipTarget';
import { Icon } from '../../components/icons/Icon';
import {
  LineText,
  ListRoot,
  Row,
  RowActionButton,
  RowActions,
  SelectCheckbox,
  SelectRail,
} from './RawLyricsList.styles';

const SHIFT_STEP_SECONDS = 0.05;

interface Props {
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
  onHoverLine: (index: number | null) => void;
}

interface RowActionTooltipProps {
  title: string;
  children: ReactElement;
}

function RowActionTooltip({ title, children }: RowActionTooltipProps) {
  return (
    <Tooltip title={title} placement="left">
      <TooltipTarget>{children}</TooltipTarget>
    </Tooltip>
  );
}

interface RawLyricsRowProps {
  line: LyricLine;
  index: number;
  isNext: boolean;
  isActive: boolean;
  pulse: LinePulse | null;
  canSetTime: boolean;
  isMobile: boolean;
  selection: LineSelection;
  gestures: SelectionGestures;
  onEditTime: (index: number, time: number) => void;
  onClearTime: (index: number) => void;
  onShift: (index: number, delta: number) => void;
  onSeekLine: (index: number) => void;
  onSetTimeToNow: (index: number) => void;
  onOpenLine: (index: number) => void;
  onHoverLine: (index: number | null) => void;
}

function RawLyricsRow({
  line,
  index,
  isNext,
  isActive,
  pulse,
  canSetTime,
  isMobile,
  selection,
  gestures,
  onEditTime,
  onClearTime,
  onShift,
  onSeekLine,
  onSetTimeToNow,
  onOpenLine,
  onHoverLine,
}: RawLyricsRowProps) {
  const isBlank = line.text.trim() === '';
  const isSelected = selection.selectedIds.has(line.id);
  const linePulse = pulse?.indices.includes(index) ? pulse : null;

  const handleLineClick = (event: MouseEvent<HTMLElement>) => {
    if (event.shiftKey) {
      selection.extendTo(index);
      return;
    }
    if (line.time !== null) {
      onSeekLine(index);
    }
  };

  return (
    <Row
      data-index={index}
      data-selected={isSelected || undefined}
      onMouseEnter={() => gestures.rowMouseEnter(index)}
      onMouseMove={() => onHoverLine(index)}
      onMouseLeave={() => onHoverLine(null)}
      onMouseDown={(event) => gestures.rowMouseDown(event, index)}
      onPointerDown={(event) => gestures.pointerDown(event, index)}
      onPointerMove={gestures.pointerMove}
      onPointerUp={gestures.pointerCancel}
      onPointerCancel={gestures.pointerCancel}
      onPointerLeave={gestures.pointerCancel}
      onClickCapture={(event) => gestures.rowClickCapture(event, index)}
      onContextMenu={gestures.rowContextMenu}
      $next={isNext}
      $active={isActive}
      $selected={isSelected}
      $selecting={selection.isSelecting}
    >
      <SelectRail
        $selecting={selection.isSelecting}
        role="presentation"
        data-select-rail
        onMouseDown={(event) => gestures.railMouseDown(event, index)}
        onClick={(event) => gestures.railClick(event, index)}
      >
        <SelectCheckbox
          className="selection-checkbox"
          checked={isSelected}
          tabIndex={-1}
          disableRipple
          size="small"
          slotProps={{ input: { 'aria-label': `Select line ${index + 1}` } }}
          icon={<span className="select-box" />}
          checkedIcon={
            <span className="select-box checked">
              <Icon name="check" size={12} />
            </span>
          }
        />
      </SelectRail>
      <TimestampInput
        time={line.time}
        onCommit={(time) => onEditTime(index, time)}
        onClear={() => onClearTime(index)}
        pulse={linePulse}
      />
      <LineText
        variant="body1"
        noWrap
        title={isBlank ? 'Instrumental break' : line.text}
        onClick={handleLineClick}
        $blank={isBlank}
        $clickable={line.time !== null}
      >
        {isBlank ? 'Instrumental break' : line.text}
      </LineText>
      {!selection.isSelecting && (
        <RowActions>
          {!isMobile && (
            <>
              <RowActionTooltip title="Shift -50 ms">
                <RowActionButton
                  disabled={line.time === null}
                  onClick={() => onShift(index, -SHIFT_STEP_SECONDS)}
                  aria-label="Shift -50 ms"
                >
                  <Icon name="remove" />
                </RowActionButton>
              </RowActionTooltip>
              <RowActionTooltip title="Shift +50 ms">
                <RowActionButton
                  disabled={line.time === null}
                  onClick={() => onShift(index, SHIFT_STEP_SECONDS)}
                  aria-label="Shift +50 ms"
                >
                  <Icon name="add" />
                </RowActionButton>
              </RowActionTooltip>
              <RowActionTooltip title="Set to current time">
                <RowActionButton
                  disabled={!canSetTime}
                  onClick={() => onSetTimeToNow(index)}
                  aria-label="Set to current time"
                >
                  <Icon name="clock" />
                </RowActionButton>
              </RowActionTooltip>
            </>
          )}
          <RowActionTooltip title="Edit line">
            <RowActionButton aria-label="Line actions" onClick={() => onOpenLine(index)}>
              <Icon name="more" />
            </RowActionButton>
          </RowActionTooltip>
        </RowActions>
      )}
    </Row>
  );
}

export const RawLyricsList = memo(function RawLyricsList({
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
  onHoverLine,
}: Props) {
  const { ref: containerRef, hideScrollbar } = useAutoHideScrollbar<HTMLDivElement>();
  const isMobile = useIsMobile();
  const gestures = useSelectionGestures({ selection, isMobile });

  const scrollToLine = useCallback(
    (index: number) => {
      const element = containerRef.current?.querySelector<HTMLElement>(`[data-index="${index}"]`);
      if (!element) {
        return;
      }
      hideScrollbar();
      element.scrollIntoView({ block: 'center', behavior: 'smooth' });
    },
    [containerRef, hideScrollbar],
  );
  useFollowedLine(nextIndex, activeIndex, scrollToLine);

  return (
    <ListRoot ref={containerRef} data-testid="raw-list" onMouseLeave={() => onHoverLine(null)}>
      {lines.map((line, index) => (
        <RawLyricsRow
          key={line.id}
          line={line}
          index={index}
          isNext={index === nextIndex}
          isActive={index === activeIndex}
          pulse={pulse}
          canSetTime={canSetTime}
          isMobile={isMobile}
          selection={selection}
          gestures={gestures}
          onEditTime={onEditTime}
          onClearTime={onClearTime}
          onShift={onShift}
          onSeekLine={onSeekLine}
          onSetTimeToNow={onSetTimeToNow}
          onOpenLine={onOpenLine}
          onHoverLine={onHoverLine}
        />
      ))}
    </ListRoot>
  );
});
