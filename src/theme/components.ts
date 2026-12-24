import { alpha, darken, lighten } from '@mui/material/styles';
import type { CSSObject, PaletteMode, ThemeOptions } from '@mui/material/styles';
import Fade from '@mui/material/Fade';
import type { AdwColors } from './colors';
import { fontSizes, fontWeights } from './typography';
import { duration, easing, transition } from './motion';
import { radii, sizes } from './layout';

function buttonPadding(isSmall: boolean, isLarge: boolean, hasIcon: boolean): string {
  if (isSmall) {
    return '2px 10px';
  }
  if (isLarge) {
    return '10px 32px';
  }
  if (hasIcon) {
    return '5px 9px';
  }
  return '5px 17px';
}

function buttonMinHeight(isSmall: boolean, isLarge: boolean): number {
  if (isSmall) {
    return sizes.small;
  }
  if (isLarge) {
    return 44;
  }
  return sizes.control;
}

function buttonFlatColor(color: string | undefined, c: AdwColors): string {
  if (color === 'primary') {
    return c.accent;
  }
  if (color === 'error') {
    return c.destructive;
  }
  return 'inherit';
}

function buttonDisabledColor(
  isFilled: boolean,
  isFlat: boolean,
  flatText: string,
  c: AdwColors,
): string {
  if (isFilled) {
    return c.accentFg;
  }
  if (isFlat) {
    return flatText;
  }
  return 'inherit';
}

function buttonDisabledBackground(
  isFilled: boolean,
  isFlat: boolean,
  fillColor: string,
  c: AdwColors,
): string {
  if (isFilled) {
    return fillColor;
  }
  if (isFlat) {
    return 'transparent';
  }
  return c.fill;
}

interface ButtonVariantOptions {
  isFlat: boolean;
  isFilled: boolean;
  color: string | undefined;
  fillColor: string;
  flatText: string;
  c: AdwColors;
}

function buttonVariantStyles({
  isFlat,
  isFilled,
  color,
  fillColor,
  flatText,
  c,
}: ButtonVariantOptions): CSSObject {
  if (isFilled) {
    return {
      color: c.accentFg,
      backgroundColor: fillColor,
      '&:hover': { backgroundColor: lighten(fillColor, 0.1), boxShadow: 'none' },
      '&:active': { backgroundColor: darken(fillColor, 0.1) },
    };
  }
  if (isFlat) {
    return {
      color: flatText,
      backgroundColor: 'transparent',
      '&:hover': { backgroundColor: c.fill },
      '&:active': { backgroundColor: c.fillHover },
    };
  }
  return {
    color: color === 'error' ? c.destructive : 'inherit',
    backgroundColor: c.fill,
    border: 'none',
    '&:hover': { backgroundColor: c.fillHover },
    '&:active': { backgroundColor: c.fillActive },
  };
}

/** MUI component overrides for the Adwaita-inspired design system. */
export function createComponentOverrides(
  mode: PaletteMode,
  c: AdwColors,
): ThemeOptions['components'] {
  const isDark = mode === 'dark';
  const focusRing = {
    outline: `2px solid ${alpha(c.accent, 0.5)}`,
    outlineOffset: -2,
  };
  const widgetTransition = transition([
    'background-color',
    'color',
    'box-shadow',
    'opacity',
    'outline-color',
  ]);

  return {
    MuiCssBaseline: {
      styleOverrides: {
        html: { colorScheme: mode, WebkitTextSizeAdjust: '100%' },
        body: {
          color: c.windowFg,
          backgroundColor: c.windowBg,
          WebkitFontSmoothing: 'antialiased',
          MozOsxFontSmoothing: 'grayscale',
        },
        '::selection': { backgroundColor: alpha(c.accentBg, 0.3) },
        ':focus-visible': focusRing,
        '@keyframes adw-pop-in': {
          from: { opacity: 0, transform: 'scale(0.9)' },
          to: { opacity: 1, transform: 'scale(1)' },
        },
        '@keyframes adw-dialog-in': {
          from: { opacity: 0, transform: 'scale(0.85)' },
          to: { opacity: 1, transform: 'scale(1)' },
        },
        '@keyframes adw-sheet-in': {
          from: { transform: 'translateY(100%)' },
          to: { transform: 'translateY(0)' },
        },
        '@keyframes adw-toast-in': {
          from: { opacity: 0, transform: 'translateY(24px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
        '@media (prefers-reduced-motion: reduce)': {
          '*, *::before, *::after': {
            animationDuration: '1ms !important',
            transitionDuration: '1ms !important',
            scrollBehavior: 'auto !important',
          },
        },
        '@supports (-moz-appearance: none)': {
          '*': {
            scrollbarColor: `${c.scrollbarThumb} transparent`,
            scrollbarWidth: 'thin',
          },
        },
        '*::-webkit-scrollbar': { width: 10, height: 10 },
        '*::-webkit-scrollbar-track': { backgroundColor: 'transparent' },
        '*::-webkit-scrollbar-button': { display: 'none', width: 0, height: 0 },
        '*::-webkit-scrollbar-thumb': {
          backgroundColor: c.scrollbarThumb,
          borderRadius: radii.pill,
          border: '3px solid transparent',
          backgroundClip: 'padding-box',
        },
        '*::-webkit-scrollbar-thumb:hover': {
          backgroundColor: c.scrollbarThumbHover,
          border: '2px solid transparent',
          backgroundClip: 'padding-box',
        },
        '*::-webkit-scrollbar-corner': { backgroundColor: 'transparent' },
      },
    },

    /** State changes are colour fades, not ripples. */
    MuiButtonBase: {
      defaultProps: { disableRipple: true, disableTouchRipple: true },
      styleOverrides: {
        root: { transition: widgetTransition, '&.Mui-focusVisible': focusRing },
      },
    },

    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: { backgroundImage: 'none' },
      },
    },

    /**
     * Default `button` is a neutral fill; `flat` is transparent; `suggested-action` and
     * `destructive-action` are filled. We map MUI's variants onto those:
     * outlined -> default (neutral fill), text -> flat, contained -> suggested / destructive.
     */
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: ({ ownerState }) => {
          const isFlat = ownerState.variant === 'text';
          const isFilled = ownerState.variant === 'contained';
          const isLarge = ownerState.size === 'large';
          const isSmall = ownerState.size === 'small';
          const hasIcon = Boolean(ownerState.startIcon || ownerState.endIcon);
          const fillColor = ownerState.color === 'error' ? c.destructiveBg : c.accentBg;
          const flatText = buttonFlatColor(ownerState.color, c);

          return {
            minHeight: buttonMinHeight(isSmall, isLarge),
            minWidth: isSmall ? 0 : sizes.control,
            padding: buttonPadding(isSmall, isLarge, hasIcon),
            gap: 6,
            borderRadius: isLarge ? radii.pill : radii.control,
            fontSize: isSmall ? fontSizes.label : fontSizes.ui,
            fontWeight: fontWeights.medium,
            boxShadow: 'none',
            ...buttonVariantStyles({
              isFlat,
              isFilled,
              color: ownerState.color,
              fillColor,
              flatText,
              c,
            }),
            '&.Mui-disabled': {
              opacity: 0.45,
              color: buttonDisabledColor(isFilled, isFlat, flatText, c),
              backgroundColor: buttonDisabledBackground(isFilled, isFlat, fillColor, c),
            },
          };
        },
        startIcon: { marginLeft: 0, marginRight: 0 },
        endIcon: { marginLeft: 0, marginRight: 0 },
      },
    },

    MuiIconButton: {
      styleOverrides: {
        root: ({ ownerState }) => ({
          width: ownerState.size === 'small' ? sizes.small : sizes.control,
          height: ownerState.size === 'small' ? sizes.small : sizes.control,
          padding: 0,
          borderRadius: radii.control,
          color: 'inherit',
          '&:hover': { backgroundColor: c.fill },
          '&:active': { backgroundColor: c.fillHover },
          '&.Mui-disabled': { opacity: 0.45, color: 'inherit' },
        }),
      },
    },

    MuiToggleButtonGroup: {
      styleOverrides: {
        root: {
          gap: 2,
          padding: 2,
          borderRadius: 8,
          backgroundColor: c.fill,
          '& .MuiToggleButtonGroup-grouped': {
            border: 'none',
            margin: 0,
            borderRadius: 6,
          },
          '& .MuiToggleButtonGroup-grouped:not(:first-of-type)': {
            borderLeft: 'none',
            marginLeft: 0,
            borderRadius: 6,
          },
          '& .MuiToggleButtonGroup-grouped:not(:last-of-type)': { borderRadius: 6 },
        },
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          minHeight: 30,
          padding: '3px 14px',
          fontSize: fontSizes.ui,
          fontWeight: fontWeights.medium,
          color: c.windowFg,
          backgroundColor: 'transparent',
          textTransform: 'none',
          '&:hover': { backgroundColor: c.fill },
          '&.Mui-selected': {
            color: c.windowFg,
            backgroundColor: c.fillActive,
            '&:hover': { backgroundColor: c.fillActive },
          },
        },
      },
    },

    MuiTabs: {
      styleOverrides: {
        root: { minHeight: sizes.control },
        indicator: { display: 'none' },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          minHeight: sizes.control,
          padding: '5px 12px',
          fontSize: fontSizes.ui,
          fontWeight: fontWeights.medium,
          color: c.windowFg,
          textTransform: 'none',
          borderRadius: radii.control,
          opacity: 1,
          '&:hover': { backgroundColor: c.fill },
          '&.Mui-selected': { color: c.windowFg, backgroundColor: c.fillActive },
        },
      },
    },

    MuiPopover: {
      defaultProps: { slots: { transition: Fade }, transitionDuration: duration.popover },
      styleOverrides: {
        paper: {
          backgroundColor: c.popoverBg,
          borderRadius: radii.card,
          boxShadow: isDark
            ? `0 0 0 1px ${c.shade}, 0 4px 24px rgba(0, 0, 0, 0.45)`
            : `0 0 0 1px ${c.cardRing}, 0 2px 14px rgba(0, 0, 0, 0.15)`,
          animation: `adw-pop-in ${duration.popover}ms ${easing.outCubic} backwards`,
          minWidth: 160,
        },
      },
    },
    MuiMenu: {
      defaultProps: { slots: { transition: Fade }, transitionDuration: duration.popover },
      styleOverrides: {
        paper: { marginTop: 4, minWidth: 230 },
        list: { padding: 8, '& .MuiDivider-root': { margin: '6px 0' } },
      },
    },
    /** The `&&` selector outranks MUI's own `min-height: auto` inside its `sm` media query. */
    MuiMenuItem: {
      styleOverrides: {
        root: {
          '&&': { minHeight: 32 },
          padding: '0 12px',
          gap: 8,
          borderRadius: radii.control,
          fontSize: fontSizes.ui,
          '&:hover': { backgroundColor: c.fill },
          '&.Mui-focusVisible': { backgroundColor: c.fill, ...focusRing },
          '&.Mui-selected': { backgroundColor: c.fill },
          '& .MuiListItemIcon-root': { minWidth: 0 },
          '&.Mui-disabled': { opacity: 0.45 },
        },
      },
    },
    MuiListItemIcon: {
      styleOverrides: { root: { minWidth: 0, color: 'inherit' } },
    },
    MuiDivider: {
      styleOverrides: { root: { borderColor: c.shade } },
    },

    MuiDialog: {
      defaultProps: {
        transitionDuration: { enter: duration.dialog, exit: duration.dialogExit },
      },
      styleOverrides: {
        paper: ({ theme }) => ({
          backgroundColor: c.dialogBg,
          borderRadius: radii.card,
          boxShadow: isDark
            ? `0 0 0 1px ${c.shade}, 0 8px 40px rgba(0, 0, 0, 0.55)`
            : `0 0 0 1px ${c.cardRing}, 0 4px 32px rgba(0, 0, 0, 0.22)`,
          animation: `adw-dialog-in ${duration.dialog}ms ${easing.outCubic} backwards`,
          margin: 16,
          [theme.breakpoints.down('sm')]: {
            '&:not(.adw-alert)': {
              margin: 0,
              width: '100%',
              maxWidth: '100%',
              maxHeight: '92%',
              borderBottomLeftRadius: 0,
              borderBottomRightRadius: 0,
              animationName: 'adw-sheet-in',
            },
          },
        }),
        container: ({ theme }) => ({
          [theme.breakpoints.down('sm')]: {
            '&:has(.MuiDialog-paper:not(.adw-alert))': { alignItems: 'flex-end' },
          },
        }),
      },
    },
    MuiDialogContent: {
      styleOverrides: { root: { padding: '12px 16px 16px' } },
    },
    /** Popover/menu backdrops are invisible click-catchers and must stay that way. */
    MuiBackdrop: {
      styleOverrides: {
        root: ({ ownerState }) => (ownerState.invisible ? {} : { backgroundColor: c.scrim }),
      },
    },

    MuiSnackbar: {
      defaultProps: {
        slots: { transition: Fade },
        transitionDuration: duration.toast,
      },
    },
    MuiSnackbarContent: {
      styleOverrides: {
        root: {
          backgroundColor: c.osdBg,
          color: c.osdFg,
          borderRadius: radii.pill,
          padding: '8px 20px',
          minWidth: 0,
          fontSize: fontSizes.ui,
          fontWeight: fontWeights.medium,
          boxShadow: '0 1px 4px rgba(0, 0, 0, 0.3)',
          animation: `adw-toast-in ${duration.toast}ms ${easing.outCubic} backwards`,
        },
        message: { padding: '4px 0' },
      },
    },

    /**
     * Keep tooltips from intercepting clicks aimed behind them, and avoid flicker when sweeping
     * across controls.
     */
    MuiTooltip: {
      defaultProps: {
        slots: { transition: Fade },
        disableInteractive: true,
        enterDelay: 500,
        leaveDelay: 0,
      },
      styleOverrides: {
        tooltip: {
          backgroundColor: c.osdBg,
          color: c.osdFg,
          borderRadius: 9,
          padding: '6px 10px',
          fontSize: fontSizes.caption,
          fontWeight: fontWeights.medium,
          boxShadow: '0 1px 4px rgba(0, 0, 0, 0.3)',
        },
      },
    },

    MuiSlider: {
      styleOverrides: {
        root: { height: 10, padding: '12px 0', color: c.accentBg },
        rail: { opacity: 1, backgroundColor: c.fillHover, borderRadius: radii.pill },
        track: { border: 'none', borderRadius: radii.pill },
        thumb: {
          width: 20,
          height: 20,
          backgroundColor: isDark ? '#f6f5f4' : '#ffffff',
          boxShadow: `0 0 0 1px ${alpha('#000', 0.18)}, 0 1px 3px ${alpha('#000', 0.25)}`,
          transition: widgetTransition,
          '&:hover, &.Mui-focusVisible, &.Mui-active': {
            boxShadow: `0 0 0 1px ${alpha('#000', 0.18)}, 0 1px 3px ${alpha('#000', 0.25)}`,
          },
          '&.Mui-focusVisible': {
            outline: `2px solid ${alpha(c.accent, 0.5)}`,
            outlineOffset: 1,
          },
          '&::before': { display: 'none' },
        },
      },
    },

    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: radii.control,
          backgroundColor: c.fill,
          minHeight: sizes.control,
          fontSize: fontSizes.ui,
          gap: 6,
          transition: widgetTransition,
          '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
          '&:hover': { backgroundColor: c.fillHover },
          '&.Mui-focused': {
            backgroundColor: c.fill,
            outline: `2px solid ${alpha(c.accent, 0.5)}`,
            outlineOffset: -2,
          },
        },
        input: { padding: '5px 10px' },
      },
    },

    MuiCircularProgress: {
      defaultProps: { color: 'inherit', thickness: 4 },
    },
  };
}
