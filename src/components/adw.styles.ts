import { styled } from '@mui/material';
import { fontSizes, fontWeights, numeric } from '../theme/typography';
import { radii, sizes } from '../theme';
import { transition } from '../theme/motion';

interface ActionRowButtonProps {
  $accent?: boolean;
}

interface TagProps {
  $bg: string;
  $fg: string;
}

export const BoxedList = styled('div')(({ theme }) => ({
  backgroundColor: theme.palette.adw.cardBg,
  borderRadius: radii.card,
  boxShadow: `0 0 0 1px ${theme.palette.adw.cardRing}`,
  overflow: 'hidden',
  '& > * + *': { borderTop: `1px solid ${theme.palette.adw.cardRing}` },
}));

export const ActionRowButton = styled('div', {
  shouldForwardProp: (prop) => prop !== '$accent',
})<ActionRowButtonProps>(({ theme, $accent }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1.5),
  minHeight: sizes.row,
  padding: theme.spacing(0.75, 1.5),
  cursor: 'pointer',
  userSelect: 'none',
  color: theme.palette.text.primary,
  backgroundColor: $accent ? `${theme.palette.primary.main}1f` : 'transparent',
  transition: transition(['background-color']),
  '&:hover': { backgroundColor: theme.palette.action.hover },
  '&:active': { backgroundColor: theme.palette.action.selected },
}));

export const RowPrefix = styled('span')(({ theme }) => ({
  display: 'inline-flex',
  flexShrink: 0,
  color: theme.palette.adw.accent,
}));

export const RowBody = styled('div')({
  flex: 1,
  minWidth: 0,
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
});

export const RowTitle = styled('span')({
  fontSize: fontSizes.ui,
  fontWeight: fontWeights.medium,
  lineHeight: 1.35,
});

export const RowSubtitle = styled('span')(({ theme }) => ({
  fontSize: fontSizes.caption,
  lineHeight: 1.35,
  color: theme.palette.text.secondary,
}));

export const RowSuffix = styled('span')(({ theme }) => ({
  display: 'inline-flex',
  flexShrink: 0,
  color: theme.palette.text.secondary,
}));

export const Keycap = styled('kbd')(({ theme }) => ({
  display: 'inline-block',
  minWidth: 24,
  padding: '2px 7px 3px',
  textAlign: 'center',
  fontFamily: 'inherit',
  fontSize: fontSizes.caption,
  fontWeight: fontWeights.medium,
  lineHeight: 1.3,
  whiteSpace: 'nowrap',
  color: theme.palette.text.primary,
  backgroundColor: theme.palette.action.hover,
  border: `1px solid ${theme.palette.adw.shade}`,
  borderBottomWidth: 2,
  borderRadius: radii.control,
}));

export const Tag = styled('span', {
  shouldForwardProp: (prop) => prop !== '$bg' && prop !== '$fg',
})<TagProps>(({ $bg, $fg }) => ({
  display: 'inline-block',
  padding: '1px 8px',
  borderRadius: radii.pill,
  fontSize: fontSizes.caption,
  fontWeight: fontWeights.heading,
  lineHeight: 1.5,
  backgroundColor: $bg,
  color: $fg,
  ...numeric,
}));
