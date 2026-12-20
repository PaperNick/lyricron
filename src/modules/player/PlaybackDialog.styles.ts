import { styled } from '@mui/material';
import { fontWeights, numeric } from '../../theme/typography';
import { sizes } from '../../theme';

export const StaticRow = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1.5),
  minHeight: sizes.row,
  padding: theme.spacing(0.75, 1.5),
}));

export const RateValue = styled('span')(({ theme }) => ({
  ...numeric,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minWidth: 56,
  padding: theme.spacing(0, 0.75),
  fontWeight: fontWeights.medium,
}));
