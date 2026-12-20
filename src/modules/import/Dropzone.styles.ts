import { Stack, Typography, alpha, styled } from '@mui/material';
import { compactPhone } from '../../theme/responsive';
import { radii } from '../../theme';
import { transition } from '../../theme/motion';

interface DropAreaProps {
  $dragging: boolean;
}

export const DropArea = styled('div')<DropAreaProps>(({ theme, $dragging }) => ({
  width: '100%',
  maxWidth: 560,
  minHeight: 180,
  padding: theme.spacing(3),
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  textAlign: 'center',
  border: '2px dashed',
  borderColor: $dragging ? theme.palette.primary.main : alpha(theme.palette.text.primary, 0.2),
  borderRadius: radii.card,
  backgroundColor: $dragging ? alpha(theme.palette.primary.main, 0.1) : theme.palette.adw.cardBg,
  cursor: 'pointer',
  transition: transition(['background-color', 'border-color']),
  '&:hover': {
    borderColor: theme.palette.primary.main,
    backgroundColor: alpha(theme.palette.primary.main, 0.06),
  },
  [compactPhone]: {
    padding: theme.spacing(2),
    minHeight: 140,
  },
  [theme.breakpoints.up('md')]: {
    minHeight: 240,
    padding: theme.spacing(5),
  },
}));

export const DropContent = styled(Stack)(({ theme }) => ({
  alignItems: 'center',
  pointerEvents: 'none',
  gap: theme.spacing(1),
  [compactPhone]: {
    gap: theme.spacing(0.5),
  },
}));

export const UploadIcon = styled('span')(({ theme }) => ({
  display: 'inline-flex',
  color: theme.palette.adw.accent,
  marginBottom: theme.spacing(1),
  '& svg': { width: 48, height: 48 },
  [compactPhone]: {
    marginBottom: 0,
    '& svg': { width: 36, height: 36 },
  },
}));

export const DropTitle = styled(Typography)({
  wordBreak: 'break-word',
});
