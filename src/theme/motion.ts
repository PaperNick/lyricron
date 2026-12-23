/**
 * Shared motion tokens: short ease-out transitions with no overshoot and no press scaling.
 * Widgets use 200 ms, popovers 150 ms, dialogs and sheets 250 ms, and toasts 200 ms.
 */
export const easing = {
  out: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
  outCubic: 'cubic-bezier(0.215, 0.61, 0.355, 1)',
  in: 'cubic-bezier(0.55, 0.055, 0.675, 0.19)',
} as const;

/**
 * Shared duration tokens. A freshly changed timestamp's tint fades over `timestampPulse`; the app
 * clears the pulse after the same time.
 */
export const duration = {
  widget: 200,
  popover: 150,
  dialog: 250,
  dialogExit: 180,
  toast: 200,
  banner: 250,
  lyric: 300,
  timestampPulse: 900,
} as const;

export function transition(properties: string[], ms: number = duration.widget): string {
  return properties.map((property) => `${property} ${ms}ms ${easing.out}`).join(', ');
}
