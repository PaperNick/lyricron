import { createTheme } from '@mui/material/styles';
import type { PaletteMode } from '@mui/material';
import { colors } from './theme/colors';
import type { AdwColors, PillPalette } from './theme/colors';
import { baseFontSize, fontFamilies, fontSizes, fontWeights } from './theme/typography';
import { duration, easing } from './theme/motion';
import { createComponentOverrides } from './theme/components';
import { radii } from './theme/layout';

export { CONTENT_MAX_WIDTH, clampedInset, radii, sizes } from './theme/layout';

declare module '@mui/material/styles' {
  interface Palette {
    pill: PillPalette;
    adw: AdwColors;
  }
  interface PaletteOptions {
    pill?: PillPalette;
    adw?: AdwColors;
  }
}

export type ThemeMode = 'system' | 'light' | 'dark';

export function createAppTheme(mode: PaletteMode) {
  const c = colors[mode];

  return createTheme({
    palette: {
      mode,
      primary: { main: c.accentBg, contrastText: c.accentFg },
      error: { main: c.destructive, contrastText: c.accentFg },
      success: { main: c.success },
      warning: { main: c.warning },
      info: { main: c.accent },
      background: {
        default: c.windowBg,
        paper: c.popoverBg,
      },
      text: {
        primary: c.windowFg,
        secondary: c.dim,
        disabled: c.faint,
      },
      divider: c.shade,
      action: {
        hover: c.fill,
        selected: c.fillHover,
        disabled: c.faint,
        disabledBackground: c.fill,
      },
      pill: c.pill,
      adw: c,
    },
    shape: { borderRadius: radii.control },
    transitions: {
      easing: {
        easeInOut: easing.out,
        easeOut: easing.outCubic,
        easeIn: easing.in,
        sharp: easing.out,
      },
      duration: {
        shortest: 100,
        shorter: duration.popover,
        short: duration.widget,
        standard: duration.dialog,
        complex: 300,
        enteringScreen: duration.dialog,
        leavingScreen: duration.dialogExit,
      },
    },
    typography: {
      fontFamily: fontFamilies.body,
      htmlFontSize: baseFontSize,
      fontSize: 15,
      h4: { fontSize: fontSizes.title1, fontWeight: fontWeights.title, lineHeight: 1.2 },
      h5: { fontSize: fontSizes.title2, fontWeight: fontWeights.title, lineHeight: 1.25 },
      h6: { fontSize: fontSizes.title4, fontWeight: fontWeights.heading, lineHeight: 1.3 },
      subtitle1: { fontSize: fontSizes.ui, fontWeight: fontWeights.heading, lineHeight: 1.4 },
      subtitle2: { fontSize: fontSizes.label, fontWeight: fontWeights.heading, lineHeight: 1.4 },
      body1: { fontSize: fontSizes.ui, fontWeight: fontWeights.regular, lineHeight: 1.5 },
      body2: { fontSize: fontSizes.label, fontWeight: fontWeights.regular, lineHeight: 1.45 },
      caption: { fontSize: fontSizes.caption, fontWeight: fontWeights.regular, lineHeight: 1.4 },
      overline: {
        fontSize: fontSizes.caption,
        fontWeight: fontWeights.heading,
        lineHeight: 1.4,
        letterSpacing: 0,
        textTransform: 'none',
      },
      button: {
        fontSize: fontSizes.ui,
        fontWeight: fontWeights.medium,
        textTransform: 'none',
        lineHeight: 1.4,
        letterSpacing: 0,
      },
    },
    components: createComponentOverrides(mode, c),
  });
}
