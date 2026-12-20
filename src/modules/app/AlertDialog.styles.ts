import { ButtonBase, Typography, styled } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { fontSizes, fontWeights } from '../../theme/typography';
import { transition } from '../../theme/motion';

export type AlertAppearance = 'default' | 'suggested' | 'destructive';

interface AlertResponsesProps {
  $stacked: boolean;
}

interface AlertButtonProps {
  $appearance: AlertAppearance;
}

function responseColor(appearance: AlertAppearance, theme: Theme): string {
  if (appearance === 'suggested') {
    return theme.palette.adw.accent;
  }
  if (appearance === 'destructive') {
    return theme.palette.adw.destructive;
  }
  return theme.palette.text.primary;
}

export const AlertBody = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
  padding: '24px 30px',
});

export const AlertHeading = styled(Typography)({
  textAlign: 'center',
  fontWeight: fontWeights.title,
}) as typeof Typography;

export const AlertResponses = styled('div', {
  shouldForwardProp: (prop) => prop !== '$stacked',
})<AlertResponsesProps>(({ theme, $stacked }) =>
  $stacked
    ? {
        display: 'flex',
        flexDirection: 'column-reverse',
        '& > *': { borderTop: `1px solid ${theme.palette.adw.shade}` },
      }
    : {
        display: 'flex',
        borderTop: `1px solid ${theme.palette.adw.shade}`,
        '& > * + *': { borderLeft: `1px solid ${theme.palette.adw.shade}` },
      },
);

export const AlertButton = styled(ButtonBase, {
  shouldForwardProp: (prop) => prop !== '$appearance',
})<AlertButtonProps>(({ theme, $appearance }) => ({
  flex: 1,
  minHeight: 44,
  padding: '10px 14px',
  fontFamily: 'inherit',
  fontSize: fontSizes.ui,
  fontWeight: fontWeights.medium,
  color: responseColor($appearance, theme),
  transition: transition(['background-color']),
  '&:hover': { backgroundColor: theme.palette.action.hover },
  '&:active': { backgroundColor: theme.palette.action.selected },
}));
