import { alpha, styled } from '@mui/material';
import { keyframes } from '@emotion/react';
import type { LinePulseDirection } from '../../types';
import { fontSizes, fontWeights, numeric } from '../../theme/typography';
import { transition } from '../../theme/motion';

interface TimestampButtonProps {
  $empty: boolean;
}

interface TimestampPulseProps {
  $direction: LinePulseDirection;
}

export const TimestampField = styled('input')(({ theme }) => ({
  width: 86,
  padding: `${theme.spacing(0.5)} ${theme.spacing(0.75)}`,
  fontFamily: 'inherit',
  ...numeric,
  fontSize: fontSizes.label,
  textAlign: 'center',
  color: theme.palette.text.primary,
  backgroundColor: theme.palette.adw.fill,
  border: 'none',
  borderRadius: theme.shape.borderRadius,
  outline: `2px solid ${alpha(theme.palette.adw.accent, 0.5)}`,
  outlineOffset: -2,
}));

export const TimestampWrap = styled('span')({
  position: 'relative',
  display: 'inline-flex',
  flexShrink: 0,
});

export const TimestampButton = styled('button')<TimestampButtonProps>(({ theme, $empty }) => ({
  width: 86,
  padding: `${theme.spacing(0.5)} ${theme.spacing(0.75)}`,
  fontFamily: 'inherit',
  ...numeric,
  fontSize: fontSizes.label,
  fontWeight: $empty ? fontWeights.regular : fontWeights.medium,
  textAlign: 'center',
  color: $empty ? theme.palette.text.disabled : theme.palette.adw.accent,
  backgroundColor: 'transparent',
  border: 'none',
  borderRadius: theme.shape.borderRadius,
  cursor: 'pointer',
  transition: transition(['background-color']),
  '&:hover': {
    backgroundColor: theme.palette.action.hover,
  },
}));

const flash = (color: string) =>
  keyframes({
    from: { backgroundColor: alpha(color, 0.5) },
    to: { backgroundColor: alpha(color, 0) },
  });

const PULSE_SLOT: Record<LinePulseDirection, 'success' | 'error' | 'info'> = {
  later: 'success',
  earlier: 'error',
  now: 'info',
};

export const TimestampPulse = styled('span')<TimestampPulseProps>(({ theme, $direction }) => ({
  position: 'absolute',
  inset: 0,
  borderRadius: theme.shape.borderRadius,
  pointerEvents: 'none',
  animation: `${flash(theme.palette[PULSE_SLOT[$direction]].main)} 700ms ease-out`,
  '@media (prefers-reduced-motion: reduce)': { animationDuration: '240ms' },
}));
