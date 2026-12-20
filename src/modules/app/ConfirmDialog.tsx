import { AlertDialog } from './AlertDialog';
import type { AlertResponse } from './AlertDialog';

interface Props {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  secondaryLabel?: string;
  onConfirm: () => void;
  onSecondary?: () => void;
  onCancel: () => void;
}

interface ResponseOptions {
  confirmLabel: string;
  secondaryLabel?: string;
  onConfirm: () => void;
  onSecondary?: () => void;
  onCancel: () => void;
}

function buildResponses({
  confirmLabel,
  secondaryLabel,
  onConfirm,
  onSecondary,
  onCancel,
}: ResponseOptions): AlertResponse[] {
  const cancel: AlertResponse = { label: 'Cancel', onClick: onCancel };
  if (!secondaryLabel) {
    return [
      cancel,
      { label: confirmLabel, onClick: onConfirm, appearance: 'destructive', autoFocus: true },
    ];
  }
  return [
    cancel,
    { label: confirmLabel, onClick: onConfirm },
    {
      label: secondaryLabel,
      onClick: () => onSecondary?.(),
      appearance: 'suggested',
      autoFocus: true,
    },
  ];
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Discard',
  secondaryLabel,
  onConfirm,
  onSecondary,
  onCancel,
}: Props) {
  return (
    <AlertDialog
      open={open}
      id="confirm-dialog"
      title={title}
      message={message}
      onClose={onCancel}
      responses={buildResponses({
        confirmLabel,
        secondaryLabel,
        onConfirm,
        onSecondary,
        onCancel,
      })}
    />
  );
}
