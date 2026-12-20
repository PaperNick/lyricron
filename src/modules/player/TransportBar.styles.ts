import { Button, IconButton, styled } from '@mui/material';
import { fontSizes, fontWeights } from '../../theme/typography';
import { clampedInset, radii } from '../../theme';
import { transition } from '../../theme/motion';
import { Keycap } from '../../components/adw.styles';

interface DockProps {
  $compact: boolean;
}

interface NextBoxProps {
  $compact: boolean;
}

interface NextLabelProps {
  $done: boolean;
}

interface NextTextProps {
  $blank: boolean;
  $done: boolean;
}

export const BarRoot = styled('div')(({ theme }) => ({
  flexShrink: 0,
  backgroundColor: theme.palette.adw.headerbarBg,
  borderTop: `1px solid ${theme.palette.adw.shade}`,
  overflow: 'hidden',
}));

/**
 * One row on wide windows: transport, Next line, seek scale, tools. On narrow ones the Next line
 * and scale take a row each, with play and Annotate underneath.
 */
export const Dock = styled('div', {
  shouldForwardProp: (prop) => prop !== '$compact',
})<DockProps>(({ theme, $compact }) =>
  $compact
    ? {
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr) auto',
        gridTemplateAreas: "'next next' 'scrub scrub' 'play annot'",
        alignItems: 'center',
        rowGap: theme.spacing(1),
        padding: theme.spacing(1, 1.5, 1.5),
      }
    : {
        display: 'grid',
        gridTemplateColumns: 'auto minmax(120px, 0.9fr) 2fr auto',
        gridTemplateAreas: "'play next scrub annot'",
        alignItems: 'center',
        gap: theme.spacing(2),
        paddingTop: theme.spacing(1.25),
        paddingBottom: theme.spacing(1.25),
        paddingLeft: clampedInset(16),
        paddingRight: clampedInset(16),
      },
);

export const Controls = styled('div')(({ theme }) => ({
  gridArea: 'play',
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(0.75),
}));

export const PlayButton = styled(IconButton)(({ theme }) => ({
  width: 52,
  height: 52,
  borderRadius: radii.pill,
  flexShrink: 0,
  backgroundColor: theme.palette.adw.fill,
  transition: transition(['background-color']),
  '&:hover': { backgroundColor: theme.palette.adw.fillHover },
  '&:active': { backgroundColor: theme.palette.adw.fillActive },
  '& svg': { width: 20, height: 20 },
}));

export const StepButton = styled(IconButton)({
  flexShrink: 0,
});

export const NextBox = styled('div', {
  shouldForwardProp: (prop) => prop !== '$compact',
})<NextBoxProps>(({ theme, $compact }) => ({
  gridArea: 'next',
  minWidth: 0,
  ...($compact && {
    display: 'flex',
    gap: theme.spacing(1.25),
    alignItems: 'baseline',
    justifyContent: 'center',
  }),
}));

export const NextLabel = styled('span', {
  shouldForwardProp: (prop) => prop !== '$done',
})<NextLabelProps>(({ theme, $done }) => ({
  display: 'block',
  flexShrink: 0,
  fontSize: fontSizes.caption,
  fontWeight: fontWeights.heading,
  lineHeight: 1.4,
  color: $done ? theme.palette.text.secondary : theme.palette.adw.accent,
}));

export const NextText = styled('div', {
  shouldForwardProp: (prop) => prop !== '$blank' && prop !== '$done',
})<NextTextProps>(({ theme, $blank, $done }) => ({
  minWidth: 0,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  fontSize: fontSizes.ui,
  fontWeight: fontWeights.medium,
  fontStyle: $blank ? 'italic' : undefined,
  color: $done ? theme.palette.text.secondary : theme.palette.text.primary,
}));

export const Scrub = styled('div')({
  gridArea: 'scrub',
  minWidth: 0,
  display: 'flex',
});

export const AnnotateWrap = styled('div')(({ theme }) => ({
  gridArea: 'annot',
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(0.75),
  justifySelf: 'end',
}));

export const AnnotateButton = styled(Button)({
  '&&': { minHeight: 52, padding: '10px 28px' },
  gap: 5,
  flexShrink: 0,
  fontSize: 16,
});

export const AnnotateKey = styled(Keycap)({
  minWidth: 0,
  padding: '0 7px 1px',
  color: '#fff',
  backgroundColor: 'rgba(255, 255, 255, 0.18)',
  borderColor: 'rgba(255, 255, 255, 0.35)',
});
