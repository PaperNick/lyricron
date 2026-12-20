export const radii = { control: 6, card: 12, pill: 9999 } as const;

export const sizes = { control: 34, small: 28, headerbar: 47, row: 50 } as const;

/**
 * The workspace stops growing at this width. Bars stay full-bleed but their contents line up
 * with the panes, so on a wide monitor the app reads as one centred column.
 */
export const CONTENT_MAX_WIDTH = 1440;

/** Horizontal padding that keeps a full-bleed bar's content inside the centred column. */
export function clampedInset(inset: number): string {
  return `max(${inset}px, calc((100% - ${CONTENT_MAX_WIDTH}px) / 2 + ${inset}px))`;
}
