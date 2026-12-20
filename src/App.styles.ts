import { Stack, Tab, Tabs, Typography, alpha, styled } from '@mui/material';
import { BrandMark } from './modules/app/BrandMark';
import { fontSizes, fontWeights } from './theme/typography';
import { compactPhone } from './theme/responsive';
import { CONTENT_MAX_WIDTH, clampedInset, radii, sizes } from './theme';
import { duration, easing } from './theme/motion';

export const Root = styled('div')(({ theme }) => ({
  height: '100dvh',
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  backgroundColor: theme.palette.background.default,
}));

export const HeaderBar = styled('header')(({ theme }) => ({
  flexShrink: 0,
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) auto minmax(0, 1fr)',
  alignItems: 'center',
  gap: theme.spacing(1),
  minHeight: sizes.headerbar,
  paddingLeft: clampedInset(6),
  paddingRight: clampedInset(6),
  boxSizing: 'border-box',
  backgroundColor: theme.palette.adw.headerbarBg,
  borderBottom: `1px solid ${theme.palette.adw.shade}`,
  color: theme.palette.text.primary,
}));

export const HeaderStart = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(0.75),
  minWidth: 0,
}));

export const HeaderEnd = styled(HeaderStart)({
  justifyContent: 'flex-end',
});

export const Linked = styled('div')(({ theme }) => ({
  display: 'inline-flex',
  borderRadius: radii.control,
  backgroundColor: theme.palette.adw.fill,
  overflow: 'hidden',
  '& .MuiButtonBase-root': { borderRadius: 0 },
  '& > * + *': { borderLeft: `1px solid ${theme.palette.adw.shade}` },
}));

export const WindowTitle = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: theme.spacing(1),
  minWidth: 0,
  maxWidth: '100%',
}));

/** The mark's viewBox is 32 x 40, so at 18 px tall it is 14.4 px wide. */
export const BrandIcon = styled(BrandMark)({
  width: 14.4,
  height: 18,
  flexShrink: 0,
});

export const WindowTitleText = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  minWidth: 0,
  lineHeight: 1.2,
  cursor: 'default',
  userSelect: 'none',
});

export const Brand = styled('span')({
  fontSize: fontSizes.ui,
  fontWeight: fontWeights.heading,
  whiteSpace: 'nowrap',
});

export const Subtitle = styled('span')(({ theme }) => ({
  maxWidth: 240,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  fontSize: fontSizes.caption,
  color: theme.palette.text.secondary,
  [theme.breakpoints.down('md')]: { maxWidth: 140 },
}));

export const Content = styled('div')({
  flex: 1,
  minHeight: 0,
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
});

export const LoadingScreen = styled('div')(({ theme }) => ({
  flex: 1,
  minHeight: 0,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: theme.spacing(1.5),
  color: theme.palette.text.secondary,
}));

/** Beside the capped column the page matches the panes rather than the window. */
export const ContentInner = styled('div')(({ theme }) => ({
  flex: 1,
  backgroundColor: theme.palette.adw.viewBg,
  minHeight: 0,
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
}));

export const UploadScreen = styled('div')(({ theme }) => ({
  flex: 1,
  minHeight: 0,
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: theme.spacing(3),
  overflowY: 'auto',
  paddingLeft: theme.spacing(2),
  paddingRight: theme.spacing(2),
  paddingTop: theme.spacing(3),
  paddingBottom: theme.spacing(3),
  [compactPhone]: {
    gap: theme.spacing(1.5),
    paddingTop: theme.spacing(2),
    paddingBottom: theme.spacing(2),
  },
  [theme.breakpoints.up('md')]: {
    gap: theme.spacing(5),
    paddingLeft: theme.spacing(3),
    paddingRight: theme.spacing(3),
    paddingTop: theme.spacing(5),
    paddingBottom: theme.spacing(5),
  },
}));

export const Hero = styled('div')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  textAlign: 'center',
  gap: theme.spacing(1),
  maxWidth: 720,
  flex: '0 0 auto',
  [compactPhone]: {
    gap: theme.spacing(0.5),
  },
}));

export const HeroIcon = styled('div')(({ theme }) => ({
  width: 96,
  height: 96,
  marginBottom: theme.spacing(1),
  borderRadius: '22%',
  display: 'grid',
  placeItems: 'center',
  backgroundColor: theme.palette.primary.main,
  boxShadow: `0 1px 2px ${alpha('#000', 0.25)}, 0 6px 16px ${alpha(theme.palette.primary.main, 0.35)}`,
  '& svg': { width: '44%', height: '44%' },
  [compactPhone]: {
    width: 64,
    height: 64,
    marginBottom: theme.spacing(0.5),
  },
}));

export const HeroBrand = styled(Typography)(({ theme }) => ({
  color: theme.palette.text.secondary,
  fontWeight: fontWeights.heading,
  cursor: 'default',
  userSelect: 'none',
}));

export const Headline = styled('h1')(({ theme }) => ({
  margin: 0,
  maxWidth: '20ch',
  fontSize: 'clamp(27px, 5vw, 40px)',
  fontWeight: fontWeights.title,
  lineHeight: 1.12,
  letterSpacing: '-0.02em',
  textWrap: 'balance',
  '& em': { fontStyle: 'normal', color: theme.palette.adw.accent },
}));

export const HeroDescription = styled(Typography)(({ theme }) => ({
  color: theme.palette.text.secondary,
  maxWidth: 520,
}));

export const PrivacyNote = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(0.75),
  color: theme.palette.text.secondary,
}));

export const PrivacyIcon = styled('span')(({ theme }) => ({
  display: 'inline-flex',
  color: theme.palette.success.main,
}));

export const DropzoneArea = styled('div')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: theme.spacing(2),
  width: '100%',
  flex: '0 0 auto',
}));

export const MobileLayout = styled('div')({
  flex: 1,
  minHeight: 0,
  display: 'flex',
  flexDirection: 'column',
});

export const MobileTabs = styled(Tabs)(({ theme }) => ({
  flexShrink: 0,
  margin: theme.spacing(1, 1.5),
  padding: 2,
  minHeight: 0,
  borderRadius: radii.control + 2,
  backgroundColor: theme.palette.adw.fill,
}));

export const MobileTab = styled(Tab)({
  minHeight: sizes.small,
  padding: '3px 12px',
});

export const PaneArea = styled('div')({
  flex: 1,
  minHeight: 0,
});

/**
 * Past the cap the column gets hairline edges, so it reads as intended rather than cut off. Panes
 * are separated by a hairline rather than floated as cards.
 */
export const DesktopGrid = styled('div')(({ theme }) => ({
  flex: 1,
  minHeight: 0,
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  width: '100%',
  maxWidth: CONTENT_MAX_WIDTH,
  alignSelf: 'center',
  [`@media (min-width: ${CONTENT_MAX_WIDTH + 1}px)`]: {
    borderLeft: `1px solid ${theme.palette.adw.shade}`,
    borderRight: `1px solid ${theme.palette.adw.shade}`,
    boxSizing: 'border-box',
  },
  '& > * + *': { borderLeft: `1px solid ${theme.palette.adw.shade}` },
}));

export const DropOverlay = styled('div')(({ theme }) => ({
  position: 'fixed',
  inset: 0,
  zIndex: theme.zIndex.modal + 1,
  display: 'grid',
  placeItems: 'center',
  backgroundColor: alpha(theme.palette.background.default, 0.86),
  boxShadow: `inset 0 0 0 3px ${theme.palette.primary.main}`,
  pointerEvents: 'none',
  animation: `adw-pop-in ${duration.widget}ms ${easing.outCubic} both`,
}));

export const OverlayContent = styled(Stack)({
  alignItems: 'center',
});

export const OverlayIcon = styled('span')(({ theme }) => ({
  display: 'inline-flex',
  color: theme.palette.adw.accent,
}));

export const OverlayTitle = styled(Typography)({
  textAlign: 'center',
});
