/** Interface font stack: Adwaita Sans when installed, otherwise self-hosted Inter (see src/index.css). */
export const fontFamilies = {
  body: "'Adwaita Sans', 'Inter Variable', Inter, Cantarell, system-ui, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
  mono: "'Adwaita Mono', 'Source Code Pro', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
} as const;

export const baseFontSize = 16;

/**
 * Central font-size scale, in rem so every size scales with the 16 px base.
 * Text roles run from caption through label, ui, and body to lyric; title1-title4 are heading
 * sizes, and iconSm-iconXl size icons.
 */
export const fontSizes = {
  caption: '0.8125rem',
  label: '0.875rem',
  ui: '0.9375rem',
  body: '1rem',
  iconSm: '1rem',
  lyric: '2rem',
  title4: '1.0833rem',
  title3: '1.25rem',
  title2: '1.25rem',
  title1: '1.6667rem',
  iconMd: '1.5rem',
  iconLg: '4rem',
  iconXl: '4.5rem',
} as const;

export const fontWeights = {
  regular: 400,
  medium: 500,
  heading: 700,
  title: 800,
} as const;

/** Tabular figures so a running clock never changes width. */
export const numeric = {
  fontVariantNumeric: 'tabular-nums',
  fontFeatureSettings: '"tnum" 1',
} as const;
