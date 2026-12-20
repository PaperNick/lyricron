import { styled } from '@mui/material';
import { radii } from '../../theme';
import type { ThemeMode } from '../../theme';
import { transition } from '../../theme/motion';

interface SwatchProps {
  $mode: ThemeMode;
}

const LIGHT_SWATCH = '#ffffff';
const DARK_SWATCH = '#2d2d31';

function swatchBackground(mode: ThemeMode): string {
  if (mode === 'light') {
    return LIGHT_SWATCH;
  }
  if (mode === 'dark') {
    return DARK_SWATCH;
  }
  return `linear-gradient(135deg, ${LIGHT_SWATCH} 50%, ${DARK_SWATCH} 50%)`;
}

export const StyleRow = styled('li')(({ theme }) => ({
  listStyle: 'none',
  display: 'flex',
  justifyContent: 'center',
  gap: theme.spacing(2),
  padding: theme.spacing(1, 2, 1.5),
}));

export const Swatch = styled('button', {
  shouldForwardProp: (prop) => prop !== '$mode',
})<SwatchProps>(({ theme, $mode }) => {
  return {
    position: 'relative',
    width: 44,
    height: 44,
    padding: 0,
    border: 'none',
    borderRadius: radii.pill,
    background: swatchBackground($mode),
    cursor: 'pointer',
    boxShadow: `inset 0 0 0 1px ${theme.palette.adw.shade}, 0 0 0 1px ${theme.palette.adw.cardRing}`,
    color: $mode === 'dark' ? LIGHT_SWATCH : '#2e3436',
    transition: transition(['box-shadow']),
    '&:hover': {
      boxShadow: `inset 0 0 0 1px ${theme.palette.adw.shade}, 0 0 0 3px ${theme.palette.adw.fillHover}`,
    },
    '&[aria-pressed="true"]': {
      boxShadow: `inset 0 0 0 1px ${theme.palette.adw.shade}, 0 0 0 3px ${theme.palette.primary.main}`,
    },
    '& .swatch-check': {
      position: 'absolute',
      right: -2,
      bottom: -2,
      width: 20,
      height: 20,
      borderRadius: radii.pill,
      display: 'grid',
      placeItems: 'center',
      backgroundColor: theme.palette.primary.main,
      color: theme.palette.primary.contrastText,
      opacity: 0,
      transform: 'scale(0.6)',
      transition: transition(['opacity', 'transform']),
    },
    '&[aria-pressed="true"] .swatch-check': { opacity: 1, transform: 'scale(1)' },
  };
});
