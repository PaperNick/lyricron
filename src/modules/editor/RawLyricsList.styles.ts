import { Checkbox, IconButton, Typography, alpha, styled } from '@mui/material';
import { PaneScrollArea, RowSurface } from './Pane.styles';
import { radii } from '../../theme';
import { transition } from '../../theme/motion';

/** The pane padding is the rail's column: it sits in the margin, rows stay aligned. */
export const ListRoot = styled(PaneScrollArea)(({ theme }) => ({
  paddingTop: theme.spacing(0.75),
  paddingBottom: theme.spacing(0.75),
}));

/**
 * @property $next The next line to annotate; shown with a dashed accent outline.
 * @property $active The line being played; gets an accent tint and bar.
 * @property $selected Whether the line is selected; gets a stronger tint.
 * @property $selecting Whether selection mode is active; makes room for the check circle.
 */
export interface RowProps {
  $next: boolean;
  $active: boolean;
  $selected: boolean;
  $selecting: boolean;
}

/** @property $selecting Moves the rail into the row while selecting; otherwise it sits in the margin. */
interface SelectRailProps {
  $selecting: boolean;
}

/**
 * Selected rows are tinted like the plain pane hover, with a transparent hairline border keeping
 * each as its own rounded tile. Active and next states are accent-coloured because blue means time.
 * While selecting, left padding makes room for the check circle; it is 1 px less than 10 / 6
 * because the transparent border adds it back.
 */
export const Row = styled(RowSurface, {
  shouldForwardProp: (prop) => !String(prop).startsWith('$'),
})<RowProps>(({ theme, $next, $active, $selected, $selecting }) => {
  const revealCheckbox = { opacity: 1 };

  return {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(1),
    paddingLeft: $selecting ? 39 : 9,
    paddingRight: 5,
    paddingTop: 1,
    paddingBottom: 1,
    border: '1px solid transparent',
    backgroundClip: 'padding-box',
    boxSizing: 'border-box',
    backgroundColor: $selected
      ? alpha(theme.palette.primary.main, 0.2)
      : $active
        ? alpha(theme.palette.primary.main, 0.12)
        : 'transparent',
    ...($next && {
      outline: `1.5px dashed ${alpha(theme.palette.primary.main, 0.7)}`,
      outlineOffset: -1.5,
    }),
    ...($active && {
      '&::before': {
        content: '""',
        position: 'absolute',
        left: 0,
        top: 8,
        bottom: 8,
        width: 3,
        borderRadius: 3,
        backgroundColor: theme.palette.primary.main,
      },
    }),
    '&:hover': {
      backgroundColor: $selected
        ? alpha(theme.palette.primary.main, 0.24)
        : $active
          ? alpha(theme.palette.primary.main, 0.16)
          : alpha(theme.palette.text.primary, 0.05),
    },
    WebkitTouchCallout: 'none',
    '& .selection-checkbox': $selecting ? revealCheckbox : undefined,
    '&:hover .selection-checkbox, &:focus-within .selection-checkbox': revealCheckbox,
  };
});

/** Hovering keeps the rail and its glow inside the pane margin; selecting moves it into the row. */
export const SelectRail = styled('div', {
  shouldForwardProp: (prop) => prop !== '$selecting',
})<SelectRailProps>(({ $selecting }) => ({
  position: 'absolute',
  left: $selecting ? 12 : -7,
  top: '50%',
  transform: 'translateY(-50%)',
  width: 20,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 1,
  cursor: 'pointer',
  userSelect: 'none',
}));

/**
 * A solid face and view-coloured halo keep the circle legible over row tints and the active bar.
 * On hover, a blue glow signals that clicking will select the line.
 */
export const SelectCheckbox = styled(Checkbox)(({ theme }) => ({
  padding: 0,
  width: 20,
  height: 20,
  opacity: 0,
  transition: transition(['opacity']),
  '&:hover': { backgroundColor: 'transparent' },
  '& .select-box': {
    width: 20,
    height: 20,
    boxSizing: 'border-box',
    borderRadius: radii.pill,
    border: `2px solid ${theme.palette.text.disabled}`,
    backgroundColor: theme.palette.adw.viewBg,
    boxShadow: `0 0 0 3px ${theme.palette.adw.viewBg}, 0 2px 8px rgba(0, 0, 0, 0.3)`,
    display: 'grid',
    placeItems: 'center',
    transition: transition(['background-color', 'border-color', 'box-shadow']),
  },
  '&:hover .select-box:not(.checked)': {
    borderColor: theme.palette.primary.main,
    boxShadow: `0 0 0 3px ${theme.palette.adw.viewBg}, 0 0 0 5px ${alpha(theme.palette.primary.main, 0.4)}, 0 2px 8px rgba(0, 0, 0, 0.3)`,
  },
  '& .select-box.checked': {
    borderColor: theme.palette.primary.main,
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.primary.contrastText,
  },
}));

export const RowActions = styled('div')({
  display: 'inline-flex',
  alignItems: 'center',
  flexShrink: 0,
  gap: 2,
  '@media (hover: hover)': {
    opacity: 0,
    transition: transition(['opacity']),
    '[data-index]:hover &, [data-index]:focus-within &': { opacity: 1 },
  },
});

export const RowActionButton = styled(IconButton)({
  width: 28,
  height: 28,
});

/**
 * @property $blank Blank lines display as instrumental breaks in an italic, muted style.
 * @property $clickable Timed lines show a pointer cursor to signal seek-on-click.
 */
export interface LineTextProps {
  $blank: boolean;
  $clickable: boolean;
}

export const LineText = styled(Typography, {
  shouldForwardProp: (prop) => prop !== '$blank' && prop !== '$clickable',
})<LineTextProps>(({ theme, $blank, $clickable }) => ({
  flex: 1,
  minWidth: 0,
  fontStyle: $blank ? 'italic' : undefined,
  color: $blank ? theme.palette.text.secondary : undefined,
  cursor: $clickable ? 'pointer' : undefined,
  padding: '0 2px',
}));
