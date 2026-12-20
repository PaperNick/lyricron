import { ToggleButtonGroup, styled } from '@mui/material';
import { radii } from '../../theme';

export const FormatToggle = styled(ToggleButtonGroup)({
  '& .MuiToggleButton-root': { flex: 1 },
});

export const CodePreview = styled('pre')(({ theme }) => ({
  margin: theme.spacing(1.5, 0, 0),
  padding: theme.spacing(1.5, 1.75),
  maxHeight: 240,
  overflow: 'auto',
  fontFamily: 'ui-monospace, "Cascadia Mono", "SF Mono", Menlo, Consolas, monospace',
  fontSize: 13.5,
  lineHeight: 1.7,
  backgroundColor: theme.palette.adw.viewBg,
  boxShadow: `0 0 0 1px ${theme.palette.adw.cardRing}`,
  borderRadius: radii.control + 2,
  whiteSpace: 'pre',
}));

export const Actions = styled('div')(({ theme }) => ({
  display: 'flex',
  gap: theme.spacing(1),
  marginTop: theme.spacing(1.5),
  '& > .MuiButton-root': { flex: 1 },
}));
