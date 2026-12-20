import { IconButton, Typography, alpha, styled } from '@mui/material';
import { fontSizes, fontWeights } from '../../theme/typography';
import { radii } from '../../theme';
import { transition } from '../../theme/motion';

export const LINE_HEIGHT = 40;

/** Shared horizontal pane padding; the row gutter math builds on it. */
export const PANE_PADDING = 1.5;

export const PaneRoot = styled('section')(({ theme }) => ({
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  minHeight: 0,
  minWidth: 0,
  backgroundColor: theme.palette.adw.viewBg,
  color: theme.palette.text.primary,
}));

/** @property $selection Selection mode: the toolbar turns accent-coloured. */
export interface HeaderProps {
  $selection?: boolean;
}

/**
 * Rarely-needed tools stay out of the way until the toolbar is hovered or focused (and are left
 * to long-press on touch screens).
 */
export const Header = styled('div', {
  shouldForwardProp: (prop) => prop !== '$selection',
})<HeaderProps>(({ theme, $selection = false }) => ({
  display: 'flex',
  alignItems: 'center',
  flexShrink: 0,
  gap: theme.spacing(0.75),
  minHeight: 50,
  boxSizing: 'border-box',
  padding: theme.spacing(0.75, 1.5, 0.75, 0),
  paddingLeft: theme.spacing(3),
  borderBottom: `1px solid ${theme.palette.adw.shade}`,
  transition: transition(['background-color', 'color']),
  '& .reveal-on-hover': {
    '@media (hover: hover)': {
      opacity: 0,
      transition: transition(['opacity', 'background-color']),
    },
    '@media (hover: none)': { display: 'none' },
  },
  '&:hover .reveal-on-hover, &:focus-within .reveal-on-hover': { opacity: 1 },
  ...($selection && {
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.primary.contrastText,
    borderBottomColor: 'transparent',
    '& .MuiIconButton-root:hover': { backgroundColor: alpha('#fff', 0.16) },
    '& .MuiIconButton-root:active': { backgroundColor: alpha('#fff', 0.26) },
    '& .MuiDivider-root': { borderColor: alpha('#fff', 0.3) },
  }),
}));

export const Title = styled(Typography)({
  fontWeight: fontWeights.heading,
});

export const Meta = styled('span')(({ theme }) => ({
  color: theme.palette.text.secondary,
  fontSize: fontSizes.label,
  whiteSpace: 'nowrap',
}));

/**
 * The scrollbar keeps its layout gutter but stays transparent until the user scrolls manually, so
 * playback auto-scrolling doesn't make it flicker into view.
 */
export const PaneScrollArea = styled('div')(({ theme }) => {
  const { scrollbarThumb, scrollbarThumbHover } = theme.palette.adw;
  return {
    flex: 1,
    minHeight: 0,
    overflowY: 'auto',
    position: 'relative',
    paddingTop: theme.spacing(0.75),
    paddingBottom: theme.spacing(1.5),
    paddingLeft: theme.spacing(PANE_PADDING),
    paddingRight: theme.spacing(PANE_PADDING),
    '&::-webkit-scrollbar-thumb': {
      backgroundColor: 'transparent',
    },
    '&::-webkit-scrollbar-thumb:hover': {
      backgroundColor: 'transparent',
    },
    '&[data-scrollbar-visible]::-webkit-scrollbar-thumb': {
      backgroundColor: scrollbarThumb,
    },
    '&[data-scrollbar-visible]::-webkit-scrollbar-thumb:hover': {
      backgroundColor: scrollbarThumbHover,
    },
    '@supports (-moz-appearance: none)': {
      scrollbarColor: 'transparent transparent',
      '&[data-scrollbar-visible]': {
        scrollbarColor: `${scrollbarThumb} transparent`,
      },
    },
  };
});

export const RowSurface = styled('div')({
  minHeight: LINE_HEIGHT,
  borderRadius: radii.control,
  transition: transition(['background-color']),
});

export const HeaderIconButton = styled(IconButton)({
  width: 32,
  height: 32,
});
