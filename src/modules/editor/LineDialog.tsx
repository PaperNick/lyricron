import { Button, DialogContent } from '@mui/material';
import type { LyricLine } from '../../types';
import { formatLrcTime } from '../../lib/time';
import { Linked } from '../../App.styles';
import { DialogHeader } from '../../components/DialogHeader';
import { Icon } from '../../components/icons/Icon';
import { AppDialog } from '../app/AppDialog';
import { Actions, BigTimestamp, LineText, Stepper } from './LineDialog.styles';

const NUDGE_SECONDS = 0.05;

/** @property index The line being edited; `null` keeps the dialog closed. */
interface Props {
  index: number | null;
  line: LyricLine | null;
  canSetTime: boolean;
  onClose: () => void;
  onShift: (index: number, delta: number) => void;
  onSetTimeToNow: (index: number) => void;
  onPlayFrom: (index: number) => void;
  onClear: (index: number) => void;
}

interface ContentProps {
  index: number;
  line: LyricLine;
  canSetTime: boolean;
  onShift: (index: number, delta: number) => void;
  onSetTimeToNow: (index: number) => void;
  onPlayFrom: (index: number) => void;
  onClear: (index: number) => void;
}

function LineDialogContent({
  index,
  line,
  canSetTime,
  onShift,
  onSetTimeToNow,
  onPlayFrom,
  onClear,
}: ContentProps) {
  const isBlank = line.text.trim() === '';
  const isUntimed = line.time === null;

  return (
    <DialogContent>
      <LineText $blank={isBlank}>{isBlank ? 'Instrumental break' : line.text}</LineText>
      <BigTimestamp $empty={isUntimed} data-testid="line-dialog-time">
        {line.time === null ? '--:--.--' : formatLrcTime(line.time)}
      </BigTimestamp>
      <Stepper>
        <Linked>
          <Button
            variant="outlined"
            aria-label="50 ms earlier"
            disabled={isUntimed}
            onClick={() => onShift(index, -NUDGE_SECONDS)}
            startIcon={<Icon name="remove" />}
          >
            50 ms
          </Button>
          <Button
            variant="outlined"
            aria-label="50 ms later"
            disabled={isUntimed}
            onClick={() => onShift(index, NUDGE_SECONDS)}
            startIcon={<Icon name="add" />}
          >
            50 ms
          </Button>
        </Linked>
      </Stepper>
      <Actions>
        <Button
          variant="outlined"
          disabled={!canSetTime}
          onClick={() => onSetTimeToNow(index)}
          startIcon={<Icon name="clock" />}
        >
          Set to now
        </Button>
        <Button
          variant="outlined"
          disabled={isUntimed}
          onClick={() => onPlayFrom(index)}
          startIcon={<Icon name="play" />}
        >
          Play from here
        </Button>
      </Actions>
      <Actions>
        <Button
          variant="outlined"
          color="error"
          disabled={isUntimed}
          onClick={() => onClear(index)}
          startIcon={<Icon name="trash" />}
        >
          Clear timestamp
        </Button>
      </Actions>
    </DialogContent>
  );
}

export function LineDialog({
  index,
  line,
  canSetTime,
  onClose,
  onShift,
  onSetTimeToNow,
  onPlayFrom,
  onClear,
}: Props) {
  const open = index !== null && line !== null;

  return (
    <AppDialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      aria-labelledby="line-dialog-title"
    >
      <DialogHeader
        id="line-dialog-title"
        title={index === null ? 'Line' : `Line ${index + 1}`}
        onClose={onClose}
      />
      {open && (
        <LineDialogContent
          index={index}
          line={line}
          canSetTime={canSetTime}
          onShift={onShift}
          onSetTimeToNow={onSetTimeToNow}
          onPlayFrom={onPlayFrom}
          onClear={onClear}
        />
      )}
    </AppDialog>
  );
}
