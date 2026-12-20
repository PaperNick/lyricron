import { styled } from '@mui/material';

export const Grabber = styled('div')(({ theme }) => ({
  display: 'none',
  flexShrink: 0,
  width: 36,
  height: 4,
  margin: '8px auto 0',
  borderRadius: 2,
  backgroundColor: theme.palette.adw.faint,
  cursor: 'grab',
  touchAction: 'none',
  [theme.breakpoints.down('sm')]: { display: 'block' },
}));
