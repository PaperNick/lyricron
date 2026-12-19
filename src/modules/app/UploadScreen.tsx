import { Typography } from '@mui/material';
import { Dropzone } from '../import/Dropzone';
import { HowItWorks } from './HowItWorks';
import {
  CenterRow,
  DropzoneArea,
  Hero,
  HeroBrand,
  HeroBrandIcon,
  HeroBrandRow,
  HeroDescription,
  PrivacyIcon,
  PrivacyNote,
  SavedProjectNotice,
  Tagline,
  UploadScreen as UploadScreenRoot,
} from '../../App.styles';

interface Props {
  fileName: string | null;
  savedAudioName: string | null;
  hasSavedContent: boolean;
  onFile: (file: File) => void;
}

function savedProjectMessage(audioName: string | null): string {
  if (audioName === null) {
    return 'Drop or choose the audio file again to reopen your saved lyrics and timestamps.';
  }
  return `Drop or choose "${audioName}" again to reopen your saved lyrics and timestamps.`;
}

export function UploadScreen({ fileName, savedAudioName, hasSavedContent, onFile }: Props) {
  return (
    <UploadScreenRoot>
      <Hero>
        <HeroBrandRow>
          <HeroBrandIcon />
          <HeroBrand variant="h4">Lyricron</HeroBrand>
        </HeroBrandRow>
        <Tagline variant="h6">Every line, right on time.</Tagline>
        <HeroDescription variant="body1">
          Create perfectly timed lyrics while you listen. Play a track, tap along, and export a
          ready-to-use LRC file.
        </HeroDescription>
      </Hero>
      <CenterRow>
        <HowItWorks />
      </CenterRow>
      <DropzoneArea>
        {hasSavedContent && (
          <SavedProjectNotice>
            <Typography variant="subtitle2" gutterBottom>
              Saved project found
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {savedProjectMessage(savedAudioName)}
            </Typography>
          </SavedProjectNotice>
        )}
        <Dropzone fileName={fileName} onFile={onFile} />
        <PrivacyNote>
          <PrivacyIcon />
          <Typography variant="caption">100% private. Works offline.</Typography>
        </PrivacyNote>
      </DropzoneArea>
    </UploadScreenRoot>
  );
}
