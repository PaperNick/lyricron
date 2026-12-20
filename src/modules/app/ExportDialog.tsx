import { useMemo, useState } from 'react';
import { Button, DialogContent, ToggleButton } from '@mui/material';
import type { ExportFormat, LyricLine } from '../../types';
import { exportText } from '../../lib/exportText';
import { useCopiedFeedback } from '../../hooks/useCopiedFeedback';
import { DialogHeader } from '../../components/DialogHeader';
import { Icon } from '../../components/icons/Icon';
import { AppDialog } from './AppDialog';
import { Actions, CodePreview, FormatToggle } from './ExportDialog.styles';

interface Props {
  open: boolean;
  lines: LyricLine[];
  onDownload: (format: ExportFormat) => void;
  onCopy: (format: ExportFormat) => Promise<boolean>;
  onClose: () => void;
}

const EMPTY_PREVIEW = 'Add lyrics (and annotate them for LRC or SRT) to export.';

export function ExportDialog({ open, lines, onDownload, onCopy, onClose }: Props) {
  const [format, setFormat] = useState<ExportFormat>('lrc');
  const { copied, markCopied } = useCopiedFeedback();

  const preview = useMemo(() => {
    if (!open) {
      return '';
    }
    return exportText(format, lines);
  }, [open, format, lines]);
  const isEmpty = preview.trim() === '';

  const handleCopy = async () => {
    if (await onCopy(format)) {
      markCopied();
    }
  };

  return (
    <AppDialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      aria-labelledby="export-dialog-title"
    >
      <DialogHeader id="export-dialog-title" title="Export" onClose={onClose} />
      <DialogContent>
        <FormatToggle
          exclusive
          fullWidth
          value={format}
          onChange={(_, value: ExportFormat | null) => {
            if (value) {
              setFormat(value);
            }
          }}
          aria-label="Export format"
        >
          <ToggleButton value="lrc" aria-label="LRC format">
            LRC
          </ToggleButton>
          <ToggleButton value="srt" aria-label="SRT format">
            SRT
          </ToggleButton>
          <ToggleButton value="txt" aria-label="Plain text format">
            TXT
          </ToggleButton>
        </FormatToggle>
        <CodePreview tabIndex={0} aria-label="Export preview" data-testid="export-preview">
          {isEmpty ? EMPTY_PREVIEW : preview}
        </CodePreview>
        <Actions>
          <Button variant="outlined" disabled={isEmpty} onClick={handleCopy}>
            <Icon name={copied ? 'check' : 'copy'} />
            {copied ? 'Copied' : 'Copy'}
          </Button>
          <Button variant="contained" disabled={isEmpty} onClick={() => onDownload(format)}>
            <Icon name="save" />
            Download
          </Button>
        </Actions>
      </DialogContent>
    </AppDialog>
  );
}
