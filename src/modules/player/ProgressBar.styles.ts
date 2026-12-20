import { Slider, Stack, Typography, styled } from '@mui/material';
import { fontSizes, numeric } from '../../theme/typography';

export const Root = styled(Stack)(({ theme }) => ({
  alignItems: 'center',
  gap: theme.spacing(1.25),
  flex: 1,
  minWidth: 0,
}));

export const Time = styled(Typography)(({ theme }) => ({
  ...numeric,
  fontSize: fontSizes.label,
  color: theme.palette.text.secondary,
}));

export const Duration = styled(Time)({
  textAlign: 'right',
});

/**
 * The scale is a 28 px row; MUI's default padding makes it taller. The 20 px knob is centred on
 * the rail's ends, so inset the rail by its radius or the knob runs into the time labels at 0:00
 * and at the end. Timed lines show as quiet neutral notches, the same on the filled and unfilled
 * parts, so a long song with many lines reads as texture rather than a blue comb.
 */
export const Seek = styled(Slider)(({ theme }) => ({
  flex: 1,
  '&&': { padding: '9px 0', height: 10, marginLeft: 10, marginRight: 10, width: 'auto' },
  '& .MuiSlider-mark, & .MuiSlider-markActive': {
    width: 2,
    height: 10,
    borderRadius: 1,
    backgroundColor: theme.palette.text.primary,
    opacity: 0.28,
    transform: 'translate(-1px, -50%)',
  },
}));
