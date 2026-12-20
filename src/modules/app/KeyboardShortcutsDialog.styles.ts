import { Stack, Typography, styled } from '@mui/material';
import { fontSizes, fontWeights } from '../../theme/typography';

export const Row = styled(Stack)(({ theme }) => ({
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.spacing(2),
  minHeight: 44,
  padding: theme.spacing(0.75, 1.5),
}));

export const Keys = styled('span')({
  display: 'inline-flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  justifyContent: 'flex-end',
  gap: 4,
  flexShrink: 0,
});

export const Description = styled(Typography)({
  textAlign: 'left',
  flex: 1,
  minWidth: 0,
  fontSize: fontSizes.ui,
});

export const GroupTitle = styled(Typography)(({ theme }) => ({
  fontWeight: fontWeights.heading,
  color: theme.palette.text.primary,
  padding: theme.spacing(0, 0.5),
}));
