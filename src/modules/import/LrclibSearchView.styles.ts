import { styled } from '@mui/material';
import { fontSizes, fontWeights } from '../../theme/typography';
import { radii, sizes } from '../../theme';
import { transition } from '../../theme/motion';

export const Entry = styled('label')(({ theme }) => ({
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(0.75),
  minHeight: sizes.control,
  padding: theme.spacing(0, 1.25),
  borderRadius: radii.control,
  backgroundColor: theme.palette.adw.fill,
  color: theme.palette.text.secondary,
  transition: transition(['background-color']),
  '&:hover': { backgroundColor: theme.palette.adw.fillHover },
  '&:focus-within': {
    color: theme.palette.text.primary,
    outline: `2px solid ${theme.palette.primary.main}80`,
    outlineOffset: -2,
  },
  '& input': {
    flex: 1,
    minWidth: 0,
    height: 32,
    border: 0,
    outline: 'none',
    background: 'none',
    font: 'inherit',
    color: theme.palette.text.primary,
  },
}));

export const ResultsHeading = styled('h3')(({ theme }) => ({
  margin: theme.spacing(2, 0.5, 1),
  fontSize: fontSizes.ui,
  fontWeight: fontWeights.heading,
}));

export const Note = styled('p')(({ theme }) => ({
  margin: theme.spacing(0.5),
  color: theme.palette.text.secondary,
}));

export const Loading = styled('div')(({ theme }) => ({
  display: 'flex',
  justifyContent: 'center',
  padding: theme.spacing(4, 0),
}));

export const ResultRow = styled('button')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1.5),
  width: '100%',
  minHeight: sizes.row,
  padding: theme.spacing(0.75, 1.5),
  border: 0,
  background: 'none',
  color: theme.palette.text.primary,
  font: 'inherit',
  textAlign: 'left',
  cursor: 'pointer',
  transition: transition(['background-color']),
  '&:hover': { backgroundColor: theme.palette.action.hover },
  '&:active': { backgroundColor: theme.palette.action.selected },
}));
