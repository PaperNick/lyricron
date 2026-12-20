import type { LyricLine } from '../types';

/** "N timed" or "N plain", used in import snackbar messages. */
export function describeLines(lines: LyricLine[]): string {
  const timedCount = lines.filter((line) => line.time !== null).length;
  return timedCount > 0 ? `${timedCount} timed` : `${lines.length} plain`;
}
