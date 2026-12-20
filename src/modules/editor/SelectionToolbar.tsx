import type { ReactElement } from 'react';
import { Divider, Tooltip, Typography } from '@mui/material';
import { TooltipTarget } from '../../components/TooltipTarget';
import { Icon } from '../../components/icons/Icon';
import { Header, Title } from './Pane.styles';
import { Spacer } from './TimedLyricsPane.styles';
import { RowActionButton } from './RawLyricsList.styles';

interface Props {
  count: number;
  timedCount: number;
  canSetTime: boolean;
  onShift: (delta: number) => void;
  onAlignToNow: () => void;
  onClearTimes: () => void;
  onDeselect: () => void;
}

interface SelectionActionProps {
  title: string;
  children: ReactElement;
}

function SelectionAction({ title, children }: SelectionActionProps) {
  return (
    <Tooltip title={title} placement="bottom">
      <TooltipTarget>{children}</TooltipTarget>
    </Tooltip>
  );
}

/**
 * Replaces the pane header while lines are selected, so bulk actions stay in
 * one compact, always-visible place instead of floating over the lyrics.
 */
export function SelectionToolbar({
  count,
  timedCount,
  canSetTime,
  onShift,
  onAlignToNow,
  onClearTimes,
  onDeselect,
}: Props) {
  const hasTimed = timedCount > 0;

  return (
    <Header $selection role="toolbar" aria-label="Selected lines actions">
      <Title variant="subtitle1" data-testid="selection-count" sx={{ whiteSpace: 'nowrap' }}>
        {count} selected
      </Title>
      {timedCount !== count ? (
        <Typography
          variant="caption"
          sx={{ whiteSpace: 'nowrap', opacity: 0.8, display: { xs: 'none', sm: 'inline' } }}
        >
          {timedCount} timed
        </Typography>
      ) : null}
      <Spacer />
      <SelectionAction title="Shift selected -50 ms">
        <RowActionButton
          aria-label="Shift selected -50 ms"
          disabled={!hasTimed}
          onClick={() => onShift(-0.05)}
        >
          <Icon name="remove" />
        </RowActionButton>
      </SelectionAction>
      <SelectionAction title="Shift selected +50 ms">
        <RowActionButton
          aria-label="Shift selected +50 ms"
          disabled={!hasTimed}
          onClick={() => onShift(0.05)}
        >
          <Icon name="add" />
        </RowActionButton>
      </SelectionAction>
      <SelectionAction title="Align first line to current time">
        <RowActionButton
          aria-label="Align first line to current time"
          disabled={!hasTimed || !canSetTime}
          onClick={onAlignToNow}
        >
          <Icon name="clock" />
        </RowActionButton>
      </SelectionAction>
      <SelectionAction title="Clear timestamps">
        <RowActionButton aria-label="Clear timestamps" disabled={!hasTimed} onClick={onClearTimes}>
          <Icon name="trash" />
        </RowActionButton>
      </SelectionAction>
      <Divider orientation="vertical" flexItem sx={{ my: 0.5 }} />
      <SelectionAction title="Deselect (Esc)">
        <RowActionButton aria-label="Deselect lines" onClick={onDeselect}>
          <Icon name="close" />
        </RowActionButton>
      </SelectionAction>
    </Header>
  );
}
