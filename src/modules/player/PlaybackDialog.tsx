import { Button, DialogContent } from '@mui/material';
import { Linked } from '../../App.styles';
import { BoxedList, RowBody, RowSubtitle, RowTitle } from '../../components/adw.styles';
import { DialogHeader } from '../../components/DialogHeader';
import { Icon } from '../../components/icons/Icon';
import { AppDialog } from '../app/AppDialog';
import { RateValue, StaticRow } from './PlaybackDialog.styles';

const MIN_RATE = 0.5;
const MAX_RATE = 2;
const RATE_STEP = 0.05;
const SHIFT_SECONDS = 0.05;

function changeRate(rate: number, delta: number): number {
  const next = Math.round((rate + delta) * 100) / 100;
  return Math.min(Math.max(next, MIN_RATE), MAX_RATE);
}

interface Props {
  open: boolean;
  onClose: () => void;
  playbackRate: number;
  onRateChange: (rate: number) => void;
  onShiftAll: (delta: number) => void;
  hasTimedLines: boolean;
  canUndo: boolean;
  onUndo: () => void;
}

export function PlaybackDialog({
  open,
  onClose,
  playbackRate,
  onRateChange,
  onShiftAll,
  hasTimedLines,
  canUndo,
  onUndo,
}: Props) {
  return (
    <AppDialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      aria-labelledby="playback-dialog-title"
    >
      <DialogHeader id="playback-dialog-title" title="Playback & timing" onClose={onClose} />
      <DialogContent>
        <BoxedList>
          <StaticRow>
            <RowBody>
              <RowTitle>Speed</RowTitle>
              <RowSubtitle>Slow down to catch fast lines</RowSubtitle>
            </RowBody>
            <Linked>
              <Button
                variant="outlined"
                aria-label="Decrease speed"
                disabled={playbackRate <= MIN_RATE}
                onClick={() => onRateChange(changeRate(playbackRate, -RATE_STEP))}
                startIcon={<Icon name="remove" />}
              ></Button>
              <RateValue data-testid="playback-rate">{Math.round(playbackRate * 100)}%</RateValue>
              <Button
                variant="outlined"
                aria-label="Increase speed"
                disabled={playbackRate >= MAX_RATE}
                onClick={() => onRateChange(changeRate(playbackRate, RATE_STEP))}
                startIcon={<Icon name="add" />}
              ></Button>
            </Linked>
          </StaticRow>
          <StaticRow>
            <RowBody>
              <RowTitle>Shift all lines</RowTitle>
              <RowSubtitle>Move every timestamp earlier or later</RowSubtitle>
            </RowBody>
            <Linked>
              <Button
                variant="outlined"
                aria-label="Shift all 50 ms earlier"
                disabled={!hasTimedLines}
                onClick={() => onShiftAll(-SHIFT_SECONDS)}
                startIcon={<Icon name="remove" />}
              >
                50 ms
              </Button>
              <Button
                variant="outlined"
                aria-label="Shift all 50 ms later"
                disabled={!hasTimedLines}
                onClick={() => onShiftAll(SHIFT_SECONDS)}
                startIcon={<Icon name="add" />}
              >
                50 ms
              </Button>
            </Linked>
          </StaticRow>
          <StaticRow>
            <RowBody>
              <RowTitle>History</RowTitle>
              <RowSubtitle>Undo the last change</RowSubtitle>
            </RowBody>
            <Button
              variant="outlined"
              disabled={!canUndo}
              onClick={onUndo}
              startIcon={<Icon name="undo" />}
            >
              Undo
            </Button>
          </StaticRow>
        </BoxedList>
      </DialogContent>
    </AppDialog>
  );
}
