import { IconButton, Tooltip } from '@mui/material';
import { Icon } from '../../components/icons/Icon';
import { ProgressBar } from './ProgressBar';
import { useIsMobile } from '../../hooks/useIsMobile';
import type { PlaybackClock } from '../../hooks/usePlaybackClock';
import { SHORTCUTS, shortcutLabel } from '../../config/shortcuts';
import { PLAYBACK_DIALOG_TITLE } from '../../config/ui';
import { TooltipTarget } from '../../components/TooltipTarget';
import {
  AnnotateButton,
  AnnotateKey,
  AnnotateWrap,
  BarRoot,
  Controls,
  Dock,
  NextBox,
  NextLabel,
  NextText,
  PlayButton,
  Scrub,
  StepButton,
} from './TransportBar.styles';

const PLAY_KEY = shortcutLabel(SHORTCUTS.playPause);
const ANNOTATE_KEY = shortcutLabel(SHORTCUTS.annotate);
const PREV_KEY = shortcutLabel(SHORTCUTS.seekBack);
const NEXT_KEY = shortcutLabel(SHORTCUTS.seekForward);

/**
 * @property nextLineText The line waiting for a timestamp; `null` once every line is timed.
 * @property nextLineIsBreak The next line is empty, which the UI calls an instrumental break.
 * @property isEmpty The project has no lines yet, so there is nothing to be "done" with.
 */
interface Props extends PlaybackClock {
  isPlaying: boolean;
  disabled: boolean;
  canAnnotate: boolean;
  annotateHint: string;
  nextLineText: string | null;
  nextLineIsBreak: boolean;
  isEmpty: boolean;
  duration: number;
  isDecoding: boolean;
  markers: number[];
  onToggle: () => void;
  onAnnotate: () => void;
  onSeek: (time: number) => void;
  onPrevLine: () => void;
  onNextLine: () => void;
  onOpenPlayback: () => void;
}

function nextLineTextLabel(
  isEmpty: boolean,
  allAnnotated: boolean,
  nextLineText: string | null,
): string {
  if (isEmpty) {
    return 'Add lyrics to begin';
  }
  if (allAnnotated) {
    return 'All lines are annotated';
  }
  return nextLineText ?? '';
}

export function TransportBar({
  isPlaying,
  disabled,
  canAnnotate,
  annotateHint,
  nextLineText,
  nextLineIsBreak,
  isEmpty,
  getTime,
  subscribeTime,
  duration,
  isDecoding,
  markers,
  onToggle,
  onAnnotate,
  onSeek,
  onPrevLine,
  onNextLine,
  onOpenPlayback,
}: Props) {
  const isMobile = useIsMobile();
  const allAnnotated = nextLineText === null && !isEmpty;

  return (
    <BarRoot>
      <Dock $compact={isMobile}>
        <Controls>
          <Tooltip title={`Previous timed line (Ctrl + ${PREV_KEY})`}>
            <TooltipTarget>
              <StepButton onClick={onPrevLine} disabled={disabled} aria-label="Previous line">
                <Icon name="skip-back" />
              </StepButton>
            </TooltipTarget>
          </Tooltip>
          <Tooltip title={`Play / Pause (${PLAY_KEY})`}>
            <TooltipTarget>
              <PlayButton
                onClick={onToggle}
                disabled={disabled}
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                <Icon name={isPlaying ? 'pause' : 'play'} />
              </PlayButton>
            </TooltipTarget>
          </Tooltip>
          <Tooltip title={`Next timed line (Ctrl + ${NEXT_KEY})`}>
            <TooltipTarget>
              <StepButton onClick={onNextLine} disabled={disabled} aria-label="Next line">
                <Icon name="skip-forward" />
              </StepButton>
            </TooltipTarget>
          </Tooltip>
        </Controls>

        <NextBox data-testid="next-line-banner" $compact={isMobile}>
          <NextLabel $done={allAnnotated}>{allAnnotated ? 'Done' : 'Next'}</NextLabel>
          <NextText $blank={nextLineIsBreak} $done={allAnnotated}>
            {nextLineTextLabel(isEmpty, allAnnotated, nextLineText)}
          </NextText>
        </NextBox>

        <Scrub>
          <ProgressBar
            getTime={getTime}
            subscribeTime={subscribeTime}
            duration={duration}
            isDecoding={isDecoding}
            disabled={disabled}
            markers={markers}
            onSeek={onSeek}
          />
        </Scrub>

        <AnnotateWrap>
          {!isMobile && (
            <Tooltip title={PLAYBACK_DIALOG_TITLE}>
              <IconButton onClick={onOpenPlayback} aria-label={PLAYBACK_DIALOG_TITLE}>
                <Icon name="settings" />
              </IconButton>
            </Tooltip>
          )}
          <Tooltip title={canAnnotate ? `Annotate the next line (${ANNOTATE_KEY})` : annotateHint}>
            <TooltipTarget>
              <AnnotateButton
                variant="contained"
                size="large"
                disabled={!canAnnotate}
                onClick={onAnnotate}
                aria-label="Annotate"
              >
                Annotate
                {!isMobile && <AnnotateKey aria-hidden>{ANNOTATE_KEY}</AnnotateKey>}
              </AnnotateButton>
            </TooltipTarget>
          </Tooltip>
        </AnnotateWrap>
      </Dock>
    </BarRoot>
  );
}
