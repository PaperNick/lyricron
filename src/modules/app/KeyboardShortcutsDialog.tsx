import { DialogContent, Stack } from '@mui/material';
import { AppDialog } from './AppDialog';
import { SHORTCUTS, shortcutLabel } from '../../config/shortcuts';
import { BoxedList, Keycap } from '../../components/adw.styles';
import { DialogHeader } from '../../components/DialogHeader';
import { Description, GroupTitle, Keys, Row } from './KeyboardShortcutsDialog.styles';

interface Props {
  open: boolean;
  onClose: () => void;
}

interface KeyComboProps {
  keys: string;
}

const playPause = shortcutLabel(SHORTCUTS.playPause);
const annotate = shortcutLabel(SHORTCUTS.annotate);
const undo = shortcutLabel(SHORTCUTS.undo);
const shiftEarlier = shortcutLabel(SHORTCUTS.shiftEarlier);
const shiftLater = shortcutLabel(SHORTCUTS.shiftLater);
const deleteKey = shortcutLabel(SHORTCUTS.delete);
const deleteActive = `Ctrl + ${shortcutLabel(SHORTCUTS.delete)}`;
const setActive = `Ctrl + ${shortcutLabel(SHORTCUTS.annotate)}`;
const seekBack = shortcutLabel(SHORTCUTS.seekBack);
const seekForward = shortcutLabel(SHORTCUTS.seekForward);
const selectUp = shortcutLabel(SHORTCUTS.selectUp);
const selectDown = shortcutLabel(SHORTCUTS.selectDown);
const deselect = shortcutLabel(SHORTCUTS.deselect);
// Help is Shift + the configured key, so `/` (default) is shown as `?`.
const help = SHORTCUTS.help === 'Slash' ? '?' : `Shift + ${shortcutLabel(SHORTCUTS.help)}`;

interface ShortcutGroup {
  title: string;
  shortcuts: [string, string][];
}

const SHORTCUT_GROUPS: ShortcutGroup[] = [
  {
    title: 'Playback',
    shortcuts: [
      [playPause, 'Play / Pause'],
      [seekBack, 'Seek -5 s'],
      [seekForward, 'Seek +5 s'],
      [`Shift + ${seekBack}`, 'Seek -1 s'],
      [`Shift + ${seekForward}`, 'Seek +1 s'],
      [`Ctrl + ${seekBack}`, 'Previous timed line'],
      [`Ctrl + ${seekForward}`, 'Next timed line'],
    ],
  },
  {
    title: 'Annotate',
    shortcuts: [
      [annotate, 'Annotate the next line'],
      [setActive, 'Set the highlighted line to the current time'],
    ],
  },
  {
    title: 'Timestamps',
    shortcuts: [
      [shiftEarlier, 'Shift the last line -50 ms'],
      [shiftLater, 'Shift the last line +50 ms'],
      [`Ctrl + ${shiftEarlier}`, 'Shift the highlighted line -50 ms'],
      [`Ctrl + ${shiftLater}`, 'Shift the highlighted line +50 ms'],
      [deleteKey, 'Delete the last timestamp'],
      [deleteActive, "Delete the highlighted line's timestamp"],
    ],
  },
  {
    title: 'Selection',
    shortcuts: [
      ['Shift + click', 'Select a range (or drag across lines)'],
      [`Shift + ${selectUp}`, 'Extend the selection up'],
      [`Shift + ${selectDown}`, 'Extend the selection down'],
      [deselect, 'Clear the selection'],
      [shiftEarlier, 'Shift the selected lines -50 ms'],
      [shiftLater, 'Shift the selected lines +50 ms'],
      [deleteKey, 'Clear the selected timestamps'],
    ],
  },
  {
    title: 'History',
    shortcuts: [
      [undo, 'Undo'],
      ['Ctrl + Z', 'Undo'],
      ['Ctrl + Shift + Z', 'Redo'],
      ['Ctrl + Y', 'Redo'],
    ],
  },
  {
    title: 'Help',
    shortcuts: [[help, 'Show this help']],
  },
];

function KeyCombo({ keys }: KeyComboProps) {
  return (
    <Keys>
      {keys.split(' + ').map((key, index) => (
        <Keycap key={`${key}-${index}`}>{key}</Keycap>
      ))}
    </Keys>
  );
}

/** 640 x 620 when there is room, otherwise nearly the whole window. */
export function KeyboardShortcutsDialog({ open, onClose }: Props) {
  return (
    <AppDialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      aria-labelledby="shortcuts-dialog-title"
      sx={{
        '& .MuiDialog-paper': {
          maxWidth: 640,
          height: { xs: '92%', sm: 'min(620px, calc(100% - 32px))' },
          maxHeight: { xs: '92%', sm: 'calc(100% - 32px)' },
        },
      }}
    >
      <DialogHeader id="shortcuts-dialog-title" title="Keyboard shortcuts" onClose={onClose} />
      <DialogContent>
        <Stack spacing={3}>
          {SHORTCUT_GROUPS.map((group) => (
            <Stack key={group.title} spacing={1}>
              <GroupTitle variant="subtitle1">{group.title}</GroupTitle>
              <BoxedList>
                {group.shortcuts.map(([keys, description]) => (
                  <Row key={`${group.title}-${keys}`} direction="row">
                    <Description variant="body1">{description}</Description>
                    <KeyCombo keys={keys} />
                  </Row>
                ))}
              </BoxedList>
            </Stack>
          ))}
        </Stack>
      </DialogContent>
    </AppDialog>
  );
}
