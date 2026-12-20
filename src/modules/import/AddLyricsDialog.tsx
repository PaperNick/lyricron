import { useState } from 'react';
import { DialogContent } from '@mui/material';
import type { EmbeddedLyricsStatus } from '../../types';
import type { LrclibSelection } from '../../lib/lrclib';
import { LYRICS_FORMATS } from '../../lib/media';
import { duration, easing } from '../../theme/motion';
import { BoxedList } from '../../components/adw.styles';
import { DialogHeader } from '../../components/DialogHeader';
import { Icon } from '../../components/icons/Icon';
import { ActionRow } from '../app/ActionRow';
import { AppDialog } from '../app/AppDialog';
import { LrclibSearchView } from './LrclibSearchView';

interface Props {
  open: boolean;
  onClose: () => void;
  fileName: string | null;
  embeddedLyricsStatus: EmbeddedLyricsStatus;
  onLoadEmbeddedLyrics: () => void;
  onSelectLrclib: (selection: LrclibSelection) => void;
  onImport: () => void;
  onManual: () => void;
}

type View = 'menu' | 'lrclib';

/**
 * Where lyrics come from: the file's own tags, LRCLIB, a lyrics file, or typed by hand. It opens by
 * itself when audio is loaded with no lyrics, and has one level of navigation
 * (Add lyrics → Search LRCLIB). In the LRCLIB view it is tall enough for a result list, and a
 * near-full sheet on narrow windows.
 */
export function AddLyricsDialog({
  open,
  onClose,
  fileName,
  embeddedLyricsStatus,
  onLoadEmbeddedLyrics,
  onSelectLrclib,
  onImport,
  onManual,
}: Props) {
  const [view, setView] = useState<View>('menu');

  const close = () => {
    setView('menu');
    onClose();
  };

  const choose = (action: () => void) => {
    action();
    close();
  };

  const inLrclib = view === 'lrclib';

  return (
    <AppDialog
      open={open}
      onClose={close}
      fullWidth
      maxWidth={inLrclib ? 'sm' : 'xs'}
      aria-labelledby="add-lyrics-title"
      slotProps={{
        paper: {
          sx: {
            transition: `max-width ${duration.dialog}ms ${easing.outCubic}`,
            ...(inLrclib && {
              height: { xs: '92%', sm: 'min(620px, calc(100% - 32px))' },
              maxHeight: { xs: '92%', sm: 'calc(100% - 32px)' },
            }),
          },
        },
      }}
    >
      <DialogHeader
        id="add-lyrics-title"
        title={inLrclib ? 'Search LRCLIB' : 'Add lyrics'}
        onClose={close}
        onBack={inLrclib ? () => setView('menu') : undefined}
      />
      <DialogContent>
        {inLrclib ? (
          <LrclibSearchView
            onSelect={(selection) => {
              onSelectLrclib(selection);
              close();
            }}
            fileName={fileName}
          />
        ) : (
          <BoxedList>
            {embeddedLyricsStatus === 'available' && (
              <ActionRow
                icon={<Icon name="audio" size={24} />}
                title="Load from MP3 tags"
                description="Use the lyrics already saved inside this file."
                onClick={() => choose(onLoadEmbeddedLyrics)}
                highlighted
              />
            )}
            <ActionRow
              icon={<Icon name="search" size={24} />}
              title="Search LRCLIB"
              description="Find synced lyrics automatically."
              onClick={() => setView('lrclib')}
            />
            <ActionRow
              icon={<Icon name="open-file" size={24} />}
              title="Import a file"
              description={`Load lyrics from ${LYRICS_FORMATS} files.`}
              onClick={() => choose(onImport)}
            />
            <ActionRow
              icon={<Icon name="edit" size={24} />}
              title="Type or paste"
              description="Write the lyrics yourself, then time each line."
              onClick={() => choose(onManual)}
            />
          </BoxedList>
        )}
      </DialogContent>
    </AppDialog>
  );
}
