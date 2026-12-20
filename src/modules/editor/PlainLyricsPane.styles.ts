import { alpha, styled } from '@mui/material';
import { fontSizes } from '../../theme/typography';
import { LINE_HEIGHT, RowSurface } from './Pane.styles';

/** Line-number gutter: inset + column width + 1px gap before the lyric text. */
const NUMBER_INSET = 10;
const NUMBER_WIDTH = 30;
/** The row's left padding, the number column and an 8 px gap, then the text's own 2 px. */
const GUTTER = NUMBER_INSET + NUMBER_WIDTH + 8 + 2;

export const MirrorWrapper = styled('div')({
  position: 'relative',
  minHeight: '100%',
});

export const Mirror = styled('div')({
  pointerEvents: 'none',
});

/**
 * @property $hovered The row under the pointer in the Timing pane; gets a subtle neutral tint.
 * @property $active The line being played; gets an accent tint and bar.
 * @property $next The next line to annotate; shown with a dashed accent outline.
 */
export interface LineRowProps {
  $hovered: boolean;
  $active: boolean;
  $next: boolean;
}

/**
 * Mirrors the row states of the Timing pane; `$hovered` follows the row under the pointer over
 * there. Right padding must equal the textarea's right padding, or wrapped lines break differently
 * in the two layers and the rows drift out of line.
 */
export const LineRow = styled(RowSurface, {
  shouldForwardProp: (prop) => prop !== '$hovered' && prop !== '$active' && prop !== '$next',
})<LineRowProps>(({ theme, $hovered, $active, $next }) => ({
  position: 'relative',
  lineHeight: `${LINE_HEIGHT}px`,
  paddingLeft: GUTTER,
  paddingRight: 6,
  backgroundColor: $active
    ? alpha(theme.palette.primary.main, 0.12)
    : $hovered
      ? alpha(theme.palette.text.primary, 0.05)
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
}));

export const BreakHint = styled('span')(({ theme }) => ({
  fontStyle: 'italic',
  color: theme.palette.text.disabled,
}));

/** @property $active The line being played; the line number uses the accent colour. */
export interface GutterNumberProps {
  $active: boolean;
}

export const GutterNumber = styled('span')<GutterNumberProps>(({ theme, $active }) => ({
  position: 'absolute',
  left: NUMBER_INSET,
  top: 0,
  width: NUMBER_WIDTH,
  textAlign: 'right',
  fontSize: fontSizes.caption,
  lineHeight: `${LINE_HEIGHT}px`,
  color: $active ? theme.palette.adw.accent : theme.palette.text.disabled,
  fontVariantNumeric: 'tabular-nums',
  userSelect: 'none',
}));

/** The text is painted by the textarea on top; only the break hint shows through. */
export const MirrorText = styled('div')({
  color: 'transparent',
  whiteSpace: 'pre-wrap',
  overflowWrap: 'break-word',
  wordBreak: 'break-word',
  fontSize: fontSizes.body,
  fontFamily: 'inherit',
});

/** Padding matches the mirror inset and gutter so the overlay text lines up with the mirror. */
export const Editor = styled('textarea')(({ theme }) => ({
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  resize: 'none',
  border: 'none',
  outline: 'none',
  backgroundColor: 'transparent',
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: fontSizes.body,
  lineHeight: `${LINE_HEIGHT}px`,
  padding: `0 6px 0 ${GUTTER}px`,
  whiteSpace: 'pre-wrap',
  overflowWrap: 'break-word',
  wordBreak: 'break-word',
  '&::placeholder': { color: theme.palette.text.disabled },
}));

export const EmptyOverlay = styled('div')(({ theme }) => ({
  position: 'absolute',
  inset: 0,
  zIndex: 2,
  display: 'flex',
  backgroundColor: theme.palette.adw.viewBg,
}));
