import { alpha, styled } from '@mui/material';
import { fontSizes, fontWeights } from '../../theme/typography';
import { radii } from '../../theme';

/**
 * @property $accent Marks the chip as accent-coloured. Neutral chips hide on narrow screens, where
 * they are the first thing to give way, as in the mockup.
 */
interface ChipProps {
  $accent?: boolean;
}

export const SavedCard = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1.5),
  width: '100%',
  maxWidth: 520,
  boxSizing: 'border-box',
  padding: theme.spacing(1.25, 1.5),
  textAlign: 'left',
  backgroundColor: theme.palette.adw.cardBg,
  boxShadow: `0 0 0 1px ${theme.palette.adw.cardRing}`,
  borderRadius: radii.card,
}));

export const SavedTile = styled('span')(({ theme }) => ({
  flexShrink: 0,
  width: 44,
  height: 44,
  borderRadius: 10,
  display: 'grid',
  placeItems: 'center',
  color: theme.palette.adw.accent,
  backgroundColor: `${theme.palette.primary.main}26`,
}));

export const SavedBody = styled('div')({
  flex: 1,
  minWidth: 0,
});

export const SavedTitle = styled('div')({
  fontSize: fontSizes.ui,
  fontWeight: fontWeights.heading,
});

export const SavedFile = styled('div')(({ theme }) => ({
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  fontSize: fontSizes.label,
  color: theme.palette.text.secondary,
}));

export const SavedChips = styled('div')(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  gap: theme.spacing(0.75),
  marginTop: theme.spacing(0.75),
}));

export const Chip = styled('span', {
  shouldForwardProp: (prop) => prop !== '$accent',
})<ChipProps>(({ theme, $accent }) => ({
  display: 'inline-block',
  padding: '1px 9px',
  borderRadius: radii.pill,
  fontSize: fontSizes.caption,
  fontWeight: fontWeights.heading,
  lineHeight: 1.55,
  whiteSpace: 'nowrap',
  [theme.breakpoints.down('md')]: $accent ? undefined : { display: 'none' },
  backgroundColor: $accent ? alpha(theme.palette.primary.main, 0.16) : theme.palette.adw.fill,
  color: $accent ? theme.palette.adw.accent : theme.palette.text.secondary,
}));
