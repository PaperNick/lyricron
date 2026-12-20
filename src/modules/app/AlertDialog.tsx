import { DialogContentText } from '@mui/material';
import { AppDialog } from './AppDialog';
import { AlertBody, AlertButton, AlertHeading, AlertResponses } from './AlertDialog.styles';
import type { AlertAppearance } from './AlertDialog.styles';

/** @property appearance `suggested` is accent-coloured and bold, `destructive` red and bold. */
export interface AlertResponse {
  label: string;
  onClick: () => void;
  appearance?: AlertAppearance;
  autoFocus?: boolean;
}

/**
 * @property id Used to build the aria ids; unique per dialog.
 * @property responses In reading order: dismiss first, most important last.
 */
interface Props {
  open: boolean;
  id: string;
  title: string;
  message: string;
  responses: AlertResponse[];
  onClose: () => void;
}

export function AlertDialog({ open, id, title, message, responses, onClose }: Props) {
  return (
    <AppDialog
      alert
      open={open}
      onClose={onClose}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
    >
      <AlertBody>
        <AlertHeading id={`${id}-title`} component="h2" variant="h5">
          {title}
        </AlertHeading>
        <DialogContentText id={`${id}-description`} sx={{ textAlign: 'center' }}>
          {message}
        </DialogContentText>
      </AlertBody>
      <AlertResponses $stacked={responses.length > 2}>
        {responses.map((response) => (
          <AlertButton
            key={response.label}
            $appearance={response.appearance ?? 'default'}
            onClick={response.onClick}
            autoFocus={response.autoFocus}
          >
            {response.label}
          </AlertButton>
        ))}
      </AlertResponses>
    </AppDialog>
  );
}
