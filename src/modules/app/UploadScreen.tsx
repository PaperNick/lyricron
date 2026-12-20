import { useRef } from 'react';
import { Button, Typography } from '@mui/material';
import type { LyricLine } from '../../types';
import { Dropzone } from '../import/Dropzone';
import { Icon } from '../../components/icons/Icon';
import { BrandMark } from './BrandMark';
import {
  DropzoneArea,
  Headline,
  Hero,
  HeroBrand,
  HeroDescription,
  HeroIcon,
  PrivacyIcon,
  PrivacyNote,
  UploadScreen as UploadScreenRoot,
} from '../../App.styles';
import {
  Chip,
  SavedBody,
  SavedCard,
  SavedChips,
  SavedFile,
  SavedTile,
  SavedTitle,
} from './UploadScreen.styles';

/**
 * @property savedLines The saved project's lines (its audio could not be restored, so it is waiting
 * for the file).
 * @property onReopen Set when the saved project's audio is still stored here, so it can be reopened
 * in one click.
 */
interface Props {
  fileName: string | null;
  savedAudioName: string | null;
  savedLines: LyricLine[];
  hasSavedContent: boolean;
  onReopen?: () => void;
  onFile: (file: File) => void;
}

function describeProgress(lines: LyricLine[]): string {
  const timed = lines.filter((line) => line.time !== null).length;
  return `${timed} of ${lines.length} ${lines.length === 1 ? 'line' : 'lines'} timed`;
}

function savedFileLabel(canReopen: boolean, savedAudioName: string | null): string {
  if (canReopen) {
    return savedAudioName ?? 'Saved project';
  }
  if (savedAudioName === null) {
    return 'Add the audio file again to continue';
  }
  return `${savedAudioName} · add the file again to continue`;
}

interface SavedProjectCardProps {
  savedAudioName: string | null;
  savedLines: LyricLine[];
  onReopen?: () => void;
  onChooseFile: () => void;
}

function SavedProjectCard({
  savedAudioName,
  savedLines,
  onReopen,
  onChooseFile,
}: SavedProjectCardProps) {
  const canReopen = onReopen !== undefined;
  const savedLabel = savedFileLabel(canReopen, savedAudioName);

  return (
    <SavedCard>
      <SavedTile>
        <Icon name="audio" size={24} />
      </SavedTile>
      <SavedBody>
        <SavedTitle>Pick up where you left off</SavedTitle>
        <SavedFile title={savedAudioName ?? undefined}>{savedLabel}</SavedFile>
        <SavedChips>
          <Chip $accent>{describeProgress(savedLines)}</Chip>
          <Chip>saved on this device</Chip>
        </SavedChips>
      </SavedBody>
      <Button variant="outlined" onClick={onReopen ?? onChooseFile}>
        {canReopen ? 'Reopen' : 'Choose file'}
      </Button>
    </SavedCard>
  );
}

export function UploadScreen({
  fileName,
  savedAudioName,
  savedLines,
  hasSavedContent,
  onReopen,
  onFile,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <UploadScreenRoot>
      <Hero>
        <HeroIcon>
          <BrandMark color="#ffffff" />
        </HeroIcon>
        <HeroBrand variant="h6">Lyricron</HeroBrand>
        <Headline>
          Every line, <em>right on time.</em>
        </Headline>
        <HeroDescription variant="body1">
          Play a track, tap along, and export a ready-to-use LRC file.
        </HeroDescription>
      </Hero>
      <DropzoneArea>
        <Dropzone fileName={fileName} onFile={onFile} inputRef={inputRef} />
        {hasSavedContent && (
          <SavedProjectCard
            savedAudioName={savedAudioName}
            savedLines={savedLines}
            onReopen={onReopen}
            onChooseFile={() => inputRef.current?.click()}
          />
        )}
        <PrivacyNote>
          <PrivacyIcon>
            <Icon name="check-round" />
          </PrivacyIcon>
          <Typography variant="caption">100% private. Works offline.</Typography>
        </PrivacyNote>
      </DropzoneArea>
    </UploadScreenRoot>
  );
}
