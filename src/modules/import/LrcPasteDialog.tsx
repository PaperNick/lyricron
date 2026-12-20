import { AlertDialog } from '../app/AlertDialog';

interface Props {
  open: boolean;
  onReplace: () => void;
  onConvert: () => void;
  onCancel: () => void;
}

export function LrcPasteDialog({ open, onReplace, onConvert, onCancel }: Props) {
  return (
    <AlertDialog
      open={open}
      id="lrc-paste-dialog"
      title="Timed lyrics pasted"
      message="You pasted timed lyrics (LRC). Load them as timed lyrics, or convert them to plain text?"
      onClose={onCancel}
      responses={[
        { label: 'Cancel', onClick: onCancel },
        { label: 'Use plain', onClick: onConvert },
        { label: 'Use timed', onClick: onReplace, appearance: 'suggested', autoFocus: true },
      ]}
    />
  );
}
