import type { ExportFormat, LyricLine } from '../types';
import { serializeLrc } from './lrc';
import { serializeSrt } from './srt';
import { linesToText } from './plain';

export function exportText(format: ExportFormat, lines: LyricLine[]): string {
  if (format === 'srt') {
    return serializeSrt(lines);
  }
  if (format === 'txt') {
    return linesToText(lines);
  }
  return serializeLrc(lines);
}
