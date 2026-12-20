import { styled } from '@mui/material';
import { fontSizes, fontWeights } from '../../theme/typography';
import { PaneScrollArea } from './Pane.styles';
import { duration, easing } from '../../theme/motion';

interface LineProps {
  $active: boolean;
  $past: boolean;
  $untimed: boolean;
  $dots: boolean;
}

/**
 * Starts at the top like a lyric sheet; only the end gets slack, so the last line can still
 * reach the middle while it plays.
 */
export const Pane = styled(PaneScrollArea)(({ theme }) => ({
  paddingLeft: theme.spacing(3),
  paddingRight: theme.spacing(3),
  paddingTop: theme.spacing(2),
  paddingBottom: '38%',
  display: 'grid',
  alignContent: 'start',
  gap: 14,
  scrollBehavior: 'smooth',
  scrollbarWidth: 'none',
  '&::-webkit-scrollbar': { display: 'none' },
}));

export const Line = styled('div', {
  shouldForwardProp: (prop) => !String(prop).startsWith('$'),
})<LineProps>(({ theme, $active, $past, $untimed, $dots }) => ({
  fontSize: fontSizes.lyric,
  fontWeight: fontWeights.title,
  letterSpacing: '-0.02em',
  lineHeight: 1.2,
  cursor: 'pointer',
  overflowWrap: 'anywhere',
  ...($dots && {
    display: 'flex',
    alignItems: 'center',
    gap: '0.3em',
    padding: '0.3em 0',
    '& i': {
      width: '0.32em',
      height: '0.32em',
      borderRadius: '50%',
      backgroundColor: 'currentColor',
    },
  }),
  transformOrigin: 'left center',
  color: $active ? theme.palette.adw.accent : theme.palette.text.primary,
  opacity: $active ? 1 : $untimed ? 0.18 : $past ? 0.45 : 0.32,
  transform: $active ? 'none' : 'scale(0.9)',
  transition: `color ${duration.lyric}ms ${easing.out}, opacity ${duration.lyric}ms ${easing.out}, transform ${duration.lyric}ms ${easing.out}`,
}));
