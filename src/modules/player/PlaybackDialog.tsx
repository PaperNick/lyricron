import type { ReactNode } from 'react';
import { Button, DialogContent } from '@mui/material';
import { Linked } from '../../App.styles';
import { PLAYBACK_DIALOG_TITLE } from '../../config/ui';
import { BoxedList, RowBody, RowSubtitle, RowTitle } from '../../components/adw.styles';
import { DialogHeader } from '../../components/DialogHeader';
import { Icon } from '../../components/icons/Icon';
import type { IconName } from '../../components/icons/Icon';
import { AppDialog } from '../app/AppDialog';
import { RateValue, StaticRow } from './PlaybackDialog.styles';

const MIN_RATE = 0.5;
const MAX_RATE = 2;
const RATE_STEP = 0.05;
const SHIFT_SECONDS = 0.05;

function changeRate(rate: number, delta: number): number {
  const next = Math.round((rate + delta) * 100) / 100;
  if (next < MIN_RATE) {
    return MIN_RATE;
  }
  if (next > MAX_RATE) {
    return MAX_RATE;
  }
  return next;
}

interface SettingRowProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

function SettingRow({ title, subtitle, children }: SettingRowProps) {
  return (
    <StaticRow>
      <RowBody>
        <RowTitle>{title}</RowTitle>
        <RowSubtitle>{subtitle}</RowSubtitle>
      </RowBody>
      <Linked>{children}</Linked>
    </StaticRow>
  );
}

interface AdjustButtonProps {
  icon: IconName;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children?: ReactNode;
}

function AdjustButton({ icon, label, onClick, disabled = false, children }: AdjustButtonProps) {
  return (
    <Button
      variant="outlined"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      startIcon={<Icon name={icon} />}
    >
      {children}
    </Button>
  );
}

interface Props {
  open: boolean;
  onClose: () => void;
  playbackRate: number;
  onRateChange: (rate: number) => void;
  onShiftAll: (delta: number) => void;
  hasTimedLines: boolean;
}

export function PlaybackDialog({
  open,
  onClose,
  playbackRate,
  onRateChange,
  onShiftAll,
  hasTimedLines,
}: Props) {
  const adjustRate = (delta: number) => onRateChange(changeRate(playbackRate, delta));

  return (
    <AppDialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      aria-labelledby="playback-dialog-title"
    >
      <DialogHeader id="playback-dialog-title" title={PLAYBACK_DIALOG_TITLE} onClose={onClose} />
      <DialogContent>
        <BoxedList>
          <SettingRow title="Speed" subtitle="Slow down to catch fast lines">
            <AdjustButton
              icon="remove"
              label="Decrease speed"
              disabled={playbackRate <= MIN_RATE}
              onClick={() => adjustRate(-RATE_STEP)}
            />
            <RateValue data-testid="playback-rate">{Math.round(playbackRate * 100)}%</RateValue>
            <AdjustButton
              icon="add"
              label="Increase speed"
              disabled={playbackRate >= MAX_RATE}
              onClick={() => adjustRate(RATE_STEP)}
            />
          </SettingRow>
          <SettingRow title="Shift all lines" subtitle="Move every timestamp earlier or later">
            <AdjustButton
              icon="remove"
              label="Shift all 50 ms earlier"
              disabled={!hasTimedLines}
              onClick={() => onShiftAll(-SHIFT_SECONDS)}
            >
              50 ms
            </AdjustButton>
            <AdjustButton
              icon="add"
              label="Shift all 50 ms later"
              disabled={!hasTimedLines}
              onClick={() => onShiftAll(SHIFT_SECONDS)}
            >
              50 ms
            </AdjustButton>
          </SettingRow>
        </BoxedList>
      </DialogContent>
    </AppDialog>
  );
}
