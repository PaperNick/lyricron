import { styled } from '@mui/material';
import { fontSizes, fontWeights, numeric } from '../../theme/typography';

interface LineTextProps {
  $blank: boolean;
}

interface BigTimestampProps {
  $empty: boolean;
}

export const LineText = styled('div', {
  shouldForwardProp: (prop) => prop !== '$blank',
})<LineTextProps>(({ theme, $blank }) => ({
  textAlign: 'center',
  color: theme.palette.text.secondary,
  fontSize: fontSizes.body,
  fontStyle: $blank ? 'italic' : undefined,
  overflowWrap: 'anywhere',
}));

export const BigTimestamp = styled('div', {
  shouldForwardProp: (prop) => prop !== '$empty',
})<BigTimestampProps>(({ theme, $empty }) => ({
  ...numeric,
  margin: theme.spacing(0.5, 0),
  textAlign: 'center',
  fontSize: 56,
  fontWeight: fontWeights.title,
  letterSpacing: '-0.03em',
  lineHeight: 1.45,
  color: $empty ? theme.palette.adw.faint : theme.palette.adw.accent,
}));

export const Stepper = styled('div')(({ theme }) => ({
  display: 'flex',
  justifyContent: 'center',
  margin: theme.spacing(1.5, 0, 1.75),
  '& .MuiButton-root': { minWidth: 100, backgroundColor: 'transparent' },
}));

export const Actions = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
  marginTop: theme.spacing(1),
  '& > .MuiButton-root': { flex: 1 },
}));
