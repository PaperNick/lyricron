import type { RefObject } from 'react';
import type { ExportFormat, LyricLine, PendingConfirm } from '../types';
import type { AnnotationStore } from '../modules/editor/useAnnotationStore';
import type { LrclibSelection } from '../lib/lrclib';
import { hasLyrics, textToLines } from '../lib/plain';
import { lrcToPlainText, parseLrc } from '../lib/lrc';
import { parseSrt } from '../lib/srt';
import { exportText } from '../lib/exportText';
import { downloadText } from '../lib/download';
import { copyTextToClipboard } from '../lib/clipboard';
import { describeLines } from '../lib/lyricsSummary';

interface LyricsTransferOptions {
  store: AnnotationStore;
  audioName: string | null;
  hasContent: boolean;
  importInputRef: RefObject<HTMLInputElement | null>;
  applyImportedLines: (lines: LyricLine[], message: string) => void;
  setSnackbar: (message: string | null) => void;
  setConfirmState: (state: PendingConfirm | null) => void;
}

export interface LyricsTransfer {
  importFile: (file?: File) => Promise<void>;
  openImport: () => void;
  selectLrclib: (selection: LrclibSelection) => void;
  exportLyrics: (format: ExportFormat) => void;
  copyExport: (format: ExportFormat) => Promise<boolean>;
  applyPastedLrc: (text: string) => void;
  convertPastedLrc: (text: string) => void;
}

function filenameForExport(audioName: string | null, extension: string): string {
  if (!audioName) {
    return `lyrics.${extension}`;
  }
  return `${audioName.replace(/\.[^.]+$/, '')}.${extension}`;
}

/** Importing lyrics from files, LRCLIB or the clipboard, and exporting/copying them back out. */
export function useLyricsTransfer({
  store,
  audioName,
  hasContent,
  importInputRef,
  applyImportedLines,
  setSnackbar,
  setConfirmState,
}: LyricsTransferOptions): LyricsTransfer {
  const confirmReplaceLyrics = (message: string, action: () => void) => {
    if (!hasContent) {
      action();
      return;
    }
    setConfirmState({
      title: 'Replace existing lyrics?',
      message,
      confirmLabel: 'Replace',
      action,
    });
  };

  const importFile = async (file?: File) => {
    if (!file) {
      return;
    }
    let text: string;
    try {
      text = await file.text();
    } catch {
      setSnackbar('Could not read that file');
      return;
    }
    const lrc = parseLrc(text);
    const timed = lrc.length > 0 ? lrc : parseSrt(text);
    const imported = timed.length > 0 ? timed : textToLines(text.trim());
    if (timed.length === 0 && !hasLyrics(imported)) {
      setSnackbar('No lyrics found in that file');
      return;
    }
    confirmReplaceLyrics(
      'This will discard your current lyrics and timestamps and load the imported file instead.',
      () => applyImportedLines(imported, `Imported ${describeLines(imported)} lines`),
    );
  };

  const openImport = () => importInputRef.current?.click();

  const applyLrclibSelection = (selection: LrclibSelection) => {
    const synced = selection.synced ? parseLrc(selection.synced) : [];
    if (synced.length > 0) {
      applyImportedLines(synced, `Loaded synced lyrics for ${selection.title}`);
      return;
    }
    if (selection.plain) {
      store.replaceLines(textToLines(selection.plain.trim()));
      setSnackbar(`Loaded plain lyrics for ${selection.title}`);
      return;
    }
    setSnackbar('No lyrics available for that track');
  };

  const selectLrclib = (selection: LrclibSelection) =>
    confirmReplaceLyrics(
      'This will discard your current lyrics and timestamps and load the selected lyrics instead.',
      () => applyLrclibSelection(selection),
    );

  const exportLyrics = (format: ExportFormat) => {
    downloadText(exportText(format, store.lines), filenameForExport(audioName, format));
  };

  const copyExport = async (format: ExportFormat) => {
    const copied = await copyTextToClipboard(exportText(format, store.lines));
    setSnackbar(
      copied ? `${format.toUpperCase()} copied to clipboard` : 'Could not copy to clipboard',
    );
    return copied;
  };

  const applyPastedLrc = (text: string) => {
    const timed = parseLrc(text);
    applyImportedLines(timed, `Loaded ${timed.length} timed lines`);
  };

  const convertPastedLrc = (text: string) => {
    store.replaceLines(textToLines(lrcToPlainText(text)));
    setSnackbar('Converted pasted lyrics to plain text');
  };

  return {
    importFile,
    openImport,
    selectLrclib,
    exportLyrics,
    copyExport,
    applyPastedLrc,
    convertPastedLrc,
  };
}
