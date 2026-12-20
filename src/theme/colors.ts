export interface PillColor {
  bg: string;
  fg: string;
}

export interface PillPalette {
  duration: PillColor;
  synced: PillColor;
  plain: PillColor;
  instrumental: PillColor;
  none: PillColor;
}

/** Semantic colour tokens for light and dark themes, with Lyricron blue as the accent. */
export interface AdwColors {
  windowBg: string;
  windowFg: string;
  viewBg: string;
  headerbarBg: string;
  shade: string;
  cardBg: string;
  cardRing: string;
  dialogBg: string;
  popoverBg: string;
  dim: string;
  faint: string;
  fill: string;
  fillHover: string;
  fillActive: string;
  accentBg: string;
  accentFg: string;
  accent: string;
  destructiveBg: string;
  destructive: string;
  success: string;
  warning: string;
  osdBg: string;
  osdFg: string;
  scrim: string;
  scrollbarThumb: string;
  scrollbarThumbHover: string;
  pill: PillPalette;
}

export const colors: Record<'light' | 'dark', AdwColors> = {
  light: {
    windowBg: '#fafafb',
    windowFg: 'rgba(0, 0, 6, 0.8)',
    viewBg: '#ffffff',
    headerbarBg: '#ffffff',
    shade: 'rgba(0, 0, 6, 0.12)',
    cardBg: '#ffffff',
    cardRing: 'rgba(0, 0, 6, 0.12)',
    dialogBg: '#fafafb',
    popoverBg: '#ffffff',
    dim: 'rgba(0, 0, 6, 0.55)',
    faint: 'rgba(0, 0, 6, 0.4)',
    fill: 'rgba(0, 0, 6, 0.08)',
    fillHover: 'rgba(0, 0, 6, 0.12)',
    fillActive: 'rgba(0, 0, 6, 0.19)',
    accentBg: '#1f6bff',
    accentFg: '#ffffff',
    accent: '#0c59e8',
    destructiveBg: '#e01b24',
    destructive: '#c01c28',
    success: '#1b8553',
    warning: '#9c6e03',
    osdBg: 'rgba(0, 0, 6, 0.82)',
    osdFg: '#ffffff',
    scrim: 'rgba(0, 0, 6, 0.3)',
    scrollbarThumb: 'rgba(0, 0, 6, 0.35)',
    scrollbarThumbHover: 'rgba(0, 0, 6, 0.55)',
    pill: {
      duration: { bg: 'rgba(0, 0, 6, 0.08)', fg: 'rgba(0, 0, 6, 0.7)' },
      synced: { bg: 'rgba(27, 133, 83, 0.15)', fg: '#1b7a4d' },
      plain: { bg: 'rgba(12, 89, 232, 0.12)', fg: '#0c59e8' },
      instrumental: { bg: 'rgba(156, 110, 3, 0.15)', fg: '#8a6103' },
      none: { bg: 'rgba(0, 0, 6, 0.06)', fg: 'rgba(0, 0, 6, 0.55)' },
    },
  },
  dark: {
    windowBg: '#222226',
    windowFg: '#ffffff',
    viewBg: '#1d1d20',
    headerbarBg: '#2e2e32',
    shade: 'rgba(0, 0, 6, 0.36)',
    cardBg: 'rgba(255, 255, 255, 0.08)',
    cardRing: 'rgba(255, 255, 255, 0.06)',
    dialogBg: '#36363a',
    popoverBg: '#36363a',
    dim: 'rgba(255, 255, 255, 0.58)',
    faint: 'rgba(255, 255, 255, 0.4)',
    fill: 'rgba(255, 255, 255, 0.1)',
    fillHover: 'rgba(255, 255, 255, 0.15)',
    fillActive: 'rgba(255, 255, 255, 0.22)',
    accentBg: '#1f6bff',
    accentFg: '#ffffff',
    accent: '#78aeff',
    destructiveBg: '#c01c28',
    destructive: '#ff7b63',
    success: '#8ff0a4',
    warning: '#ffc057',
    osdBg: 'rgba(0, 0, 6, 0.82)',
    osdFg: '#ffffff',
    scrim: 'rgba(0, 0, 6, 0.55)',
    scrollbarThumb: 'rgba(255, 255, 255, 0.35)',
    scrollbarThumbHover: 'rgba(255, 255, 255, 0.55)',
    pill: {
      duration: { bg: 'rgba(255, 255, 255, 0.1)', fg: 'rgba(255, 255, 255, 0.8)' },
      synced: { bg: 'rgba(143, 240, 164, 0.16)', fg: '#8ff0a4' },
      plain: { bg: 'rgba(120, 174, 255, 0.16)', fg: '#78aeff' },
      instrumental: { bg: 'rgba(255, 192, 87, 0.16)', fg: '#ffc057' },
      none: { bg: 'rgba(255, 255, 255, 0.07)', fg: 'rgba(255, 255, 255, 0.58)' },
    },
  },
};

export const brandBlue = '#1f6bff';
