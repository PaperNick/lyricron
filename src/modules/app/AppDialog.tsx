import { useState } from 'react';
import { Dialog as MuiDialog, useMediaQuery, useTheme } from '@mui/material';
import type { DialogProps } from '@mui/material';
import { useSheetDrag } from './useSheetDrag';
import { Grabber } from './AppDialog.styles';

/**
 * @property alert An alert always floats in the middle; a regular dialog turns into a bottom sheet
 * on narrow windows.
 */
interface Props extends DialogProps {
  alert?: boolean;
}

/**
 * A MUI `Dialog` that keeps rendering its last contents while the closing
 * transition runs, so clearing state on close doesn't collapse the paper to
 * an empty box mid-fade. On narrow windows a non-alert dialog is a bottom sheet that can be
 * dragged down by its grabber or header to dismiss.
 */
export function AppDialog({ open, children, alert = false, slotProps, onClose, ...props }: Props) {
  const [retained, setRetained] = useState(children);
  const theme = useTheme();
  const isNarrow = useMediaQuery(theme.breakpoints.down('sm'));
  const isSheet = isNarrow && !alert;
  const sheetDrag = useSheetDrag(isSheet, () => onClose?.({}, 'backdropClick'));

  // Derive during render; `children` is stable on the re-render, so it runs
  // once and cannot loop.
  if (open && retained !== children) {
    setRetained(children);
  }

  return (
    <MuiDialog
      {...props}
      open={open}
      onClose={onClose}
      slotProps={{
        ...slotProps,
        paper: alert
          ? {
              className: 'adw-alert',
              sx: { width: 372, maxWidth: 'calc(100% - 32px)', borderRadius: '13px' },
            }
          : {
              ...(slotProps?.paper as object),
              ...sheetDrag,
            },
      }}
    >
      {!alert && <Grabber data-sheet-handle aria-hidden />}
      {open ? children : retained}
    </MuiDialog>
  );
}
