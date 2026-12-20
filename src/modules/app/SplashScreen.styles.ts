import { keyframes, styled } from '@mui/material/styles';

const slide = keyframes`
  0% { transform: translateX(-110%); }
  100% { transform: translateX(270%); }
`;

export const Layer = styled('div')(({ theme }) => ({
  position: 'fixed',
  inset: 0,
  zIndex: theme.zIndex.tooltip + 10,
}));

export const Backdrop = styled('div')(({ theme }) => ({
  position: 'absolute',
  inset: 0,
  backgroundColor: theme.palette.background.default,
}));

export const Stage = styled('div')(({ theme }) => ({
  position: 'absolute',
  inset: 0,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: theme.spacing(2),
  padding: theme.spacing(3),
  textAlign: 'center',
}));

export const MarkWrap = styled('div')({
  position: 'relative',
  height: 'clamp(5rem, 3.6rem + 7vw, 8.5rem)',
  aspectRatio: '32 / 40',
  willChange: 'transform',
  '& svg': { width: '100%', height: '100%', overflow: 'visible' },
});

/** `pathLength={1}` on every path, so dash offsets run 0..1 regardless of the real length. */
export const DrawPath = styled('path')(({ theme }) => ({
  fill: 'none',
  stroke: theme.palette.primary.main,
  strokeWidth: 4.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  strokeDasharray: '1 3',
  strokeDashoffset: 1,
}));

export const SparkPath = styled('path')(({ theme }) => ({
  fill: 'none',
  stroke: theme.palette.text.primary,
  strokeWidth: 4.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  strokeDasharray: '0.1 4',
  strokeDashoffset: 0,
  opacity: 0,
}));

export const Wordmark = styled('h1')(({ theme }) => ({
  margin: theme.spacing(0.5, 0, 0),
  display: 'flex',
  fontFamily: theme.typography.fontFamily,
  fontWeight: 700,
  letterSpacing: '-0.035em',
  fontSize: 'clamp(2.986rem, 2.607rem + 1.6846vw, 4.2915rem)',
  lineHeight: 1,
  color: theme.palette.text.primary,
}));

export const Letter = styled('span')({
  display: 'inline-block',
  opacity: 0,
});

export const Tagline = styled('p')(({ theme }) => ({
  margin: 0,
  fontSize: 'clamp(1.2rem, 1.1401rem + 0.2661vw, 1.4063rem)',
  lineHeight: 1.3,
  color: theme.palette.text.secondary,
  opacity: 0,
}));

export const Status = styled('div')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: theme.spacing(1),
  marginTop: theme.spacing(3),
  color: theme.palette.text.secondary,
  fontSize: '0.875rem',
  opacity: 0,
}));

export const Track = styled('span')(({ theme }) => ({
  position: 'relative',
  width: 'clamp(7rem, 5rem + 8vw, 11rem)',
  height: 4,
  borderRadius: 4,
  backgroundColor: theme.palette.action.selected,
  overflow: 'hidden',
  '&::after': {
    content: '""',
    position: 'absolute',
    inset: '0 auto 0 0',
    width: '38%',
    borderRadius: 4,
    backgroundColor: theme.palette.primary.main,
    animation: `${slide} 1.25s cubic-bezier(0.22, 1, 0.36, 1) infinite`,
  },
  '@media (prefers-reduced-motion: reduce)': {
    '&::after': { animation: 'none', width: '100%', opacity: 0.5 },
  },
}));
