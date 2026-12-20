import { alpha, styled } from '@mui/material';
import { fontSizes, fontWeights } from '../theme/typography';
import { radii } from '../theme';

export const Root = styled('div')(({ theme }) => ({
  flex: 1,
  minHeight: 0,
  display: 'grid',
  placeItems: 'center',
  overflowY: 'auto',
  padding: theme.spacing(3, 2),
}));

export const Frame = styled('div')(({ theme }) => ({
  width: '100%',
  maxWidth: 380,
  boxSizing: 'border-box',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: theme.spacing(1),
  padding: theme.spacing(4, 3),
  textAlign: 'center',
  border: `2px dashed ${alpha(theme.palette.text.primary, 0.2)}`,
  borderRadius: radii.card,
  backgroundColor: theme.palette.adw.cardBg,
  [theme.breakpoints.down('sm')]: { padding: theme.spacing(3, 2.5) },
}));

export const IconTile = styled('span')(({ theme }) => ({
  width: 64,
  height: 64,
  marginBottom: theme.spacing(1),
  display: 'grid',
  placeItems: 'center',
  borderRadius: '22%',
  color: theme.palette.adw.accent,
  backgroundColor: alpha(theme.palette.primary.main, 0.14),
}));

export const Title = styled('h3')(({ theme }) => ({
  margin: 0,
  fontSize: fontSizes.title4,
  fontWeight: fontWeights.heading,
  color: theme.palette.text.primary,
}));

export const Description = styled('p')(({ theme }) => ({
  margin: 0,
  maxWidth: '32ch',
  color: theme.palette.text.secondary,
  textWrap: 'balance',
}));

export const Action = styled('div')(({ theme }) => ({ marginTop: theme.spacing(1.5) }));
