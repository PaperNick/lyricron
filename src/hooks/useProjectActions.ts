import { useRef, useState } from 'react';
import type { RefObject } from 'react';
import type {
  AppScreen,
  EmbeddedLyricsStatus,
  ExportFormat,
  LyricLine,
  MobileTab,
  PendingConfirm,
} from '../types';
import type { AnnotationStore } from '../modules/editor/useAnnotationStore';
import type { AudioPlayer } from '../modules/player/useAudioPlayer';
import type { LrclibSelection } from '../lib/lrclib';
import { hasLyrics, linesToText, textToLines } from '../lib/plain';
import { lrcToPlainText, parseLrc, serializeLrc } from '../lib/lrc';
import { parseSrt, serializeSrt } from '../lib/srt';
import { isLyricsFile, isMp3, isPlayableMedia, LYRICS_FORMATS } from '../lib/media';
import { embeddedLyricsToLines, extractEmbeddedLyrics } from '../lib/embeddedLyrics';
import { clearStoredAudio, saveStoredAudio } from '../lib/audioStorage';
import type { SaveStoredAudioResult } from '../lib/audioStorage';

const AUDIO_STORAGE_WARNINGS: Record<Exclude<SaveStoredAudioResult, 'stored'>, string> = {
  'too-large': 'This file is too large to auto-save; your lyrics are still saved',
  'insufficient-space':
    'Not enough browser storage to auto-save this file; your lyrics are still saved',
};

interface ProjectActionsOptions {
  store: AnnotationStore;
  player: AudioPlayer;
  screen: AppScreen;
  hasContent: boolean;
  isMobile: boolean;
  importInputRef: RefObject<HTMLInputElement | null>;
  setLyricsReady: (ready: boolean) => void;
  setMobileTab: (tab: MobileTab) => void;
  setSnackbar: (message: string | null) => void;
  setConfirmState: (state: PendingConfirm | null) => void;
  setHoveredIndex: (index: number | null) => void;
}

export interface ProjectActions {
  importFile: (file?: File) => Promise<void>;
  openImport: () => void;
  selectLrclib: (selection: LrclibSelection) => void;
  exportLyrics: (format: ExportFormat) => void;
  copyPlain: () => Promise<boolean>;
  copyTimed: () => Promise<boolean>;
  applyPastedLrc: (text: string) => void;
  convertPastedLrc: (text: string) => void;
  reset: () => void;
  newProject: () => void;
  restoreAudio: (file: File) => void;
  loadDroppedFile: (file: File) => void;
  handleDroppedFile: (file: File) => void;
  embeddedLyricsStatus: EmbeddedLyricsStatus;
  importEmbeddedLyrics: () => void;
}

/** "N timed" or "N plain", used in import snackbar messages. */
function describeLines(lines: LyricLine[]): string {
  const timedCount = lines.filter((line) => line.time !== null).length;
  return timedCount > 0 ? `${timedCount} timed` : `${lines.length} plain`;
}

/** Project-level actions: loading, exporting, copying and resetting lyrics. */
export function useProjectActions({
  store,
  player,
  screen,
  hasContent,
  isMobile,
  importInputRef,
  setLyricsReady,
  setMobileTab,
  setSnackbar,
  setConfirmState,
  setHoveredIndex,
}: ProjectActionsOptions): ProjectActions {
  const loadTokenRef = useRef(0);
  const [embeddedLines, setEmbeddedLines] = useState<LyricLine[] | null>(null);
  const [embeddedStatus, setEmbeddedStatus] = useState<EmbeddedLyricsStatus>('checking');

  const applyImportedLines = (imported: LyricLine[], message: string) => {
    store.replaceLines(imported);
    setLyricsReady(true);
    if (isMobile) {
      setMobileTab('timed');
    }
    setSnackbar(message);
  };

  const clearLines = () => {
    store.replaceLines([]);
    setLyricsReady(false);
  };

  /** Skips the prompt when there are no lyrics to replace. */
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

  /**
   * Scans a chosen file for lyrics embedded in its ID3 tags. The result feeds
   * the "Load from MP3" card on the add-lyrics screen; nothing is applied
   * until the user picks it.
   */
  const detectEmbeddedLyrics = async (file: File, token: number) => {
    let lines: LyricLine[] | null = null;
    try {
      const embedded = await extractEmbeddedLyrics(file);
      if (embedded) {
        const candidate = embeddedLyricsToLines(embedded);
        if (hasLyrics(candidate)) {
          lines = candidate;
        }
      }
    } catch {
      // A malformed tag simply means there is nothing to offer.
    }

    if (token !== loadTokenRef.current) {
      return; // A newer file was loaded while this scan was still in flight.
    }
    setEmbeddedLines(lines);
    setEmbeddedStatus(lines ? 'available' : 'none');
  };

  /** Loads the lyrics detected in the current file's tags, if any. */
  const importEmbeddedLyrics = () => {
    if (!embeddedLines) {
      return;
    }
    applyImportedLines(
      embeddedLines,
      `Imported ${describeLines(embeddedLines)} lines from MP3 tags`,
    );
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
      setLyricsReady(true);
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

  const download = (content: string, extension: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${(player.fileName ?? 'lyrics').replace(/\.[^.]+$/, '')}.${extension}`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const exportLyrics = (format: ExportFormat) => {
    if (format === 'srt') {
      download(serializeSrt(store.lines), 'srt');
    } else {
      download(serializeLrc(store.lines), 'lrc');
    }
  };

  const copyToClipboard = async (text: string, successMessage: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setSnackbar(successMessage);
      return true;
    } catch {
      setSnackbar('Could not copy to clipboard');
      return false;
    }
  };

  const copyPlain = () =>
    copyToClipboard(linesToText(store.lines), 'Plain lyrics copied to clipboard');

  const copyTimed = () =>
    copyToClipboard(serializeLrc(store.lines), 'Timed lyrics copied to clipboard');

  const applyPastedLrc = (text: string) => {
    const timed = parseLrc(text);
    applyImportedLines(timed, `Loaded ${timed.length} timed lines`);
  };

  const convertPastedLrc = (text: string) => {
    store.replaceLines(textToLines(lrcToPlainText(text)));
    setLyricsReady(true);
    setSnackbar('Converted pasted lyrics to plain text');
  };

  const reset = () => {
    const clear = () => {
      player.pause();
      clearLines();
    };

    // Nothing to lose: skip the confirmation and head back to the add-lyrics screen.
    if (!hasContent) {
      clear();
      return;
    }

    setConfirmState({
      title: 'Clear everything?',
      message: 'This will remove all lyrics and timestamps. This cannot be undone.',
      confirmLabel: 'Clear',
      action: clear,
    });
  };

  const resetLyricsState = () => {
    clearLines();
    setHoveredIndex(null);
    setMobileTab('lyrics');
  };

  const rememberAudio = (file: File) => {
    const token = loadTokenRef.current;
    void (async () => {
      try {
        const result = await saveStoredAudio(file);
        if (result === 'stored' || token !== loadTokenRef.current) {
          return;
        }
        setSnackbar(AUDIO_STORAGE_WARNINGS[result]);
      } catch {
        // Storage can be unavailable or full; the lyrics are still persisted.
      }
    })();
  };

  const clearProject = () => {
    loadTokenRef.current += 1;
    player.reset();
    resetLyricsState();
    setEmbeddedLines(null);
    setEmbeddedStatus('checking');
    void clearStoredAudio();
  };

  const confirmNewProject = (message: string, action: () => void) =>
    setConfirmState({
      title: 'Start a new project?',
      message,
      confirmLabel: 'New project',
      action,
    });

  const newProject = () =>
    confirmNewProject(
      'This will remove the current audio, lyrics and timestamps so you can upload a new MP3.',
      clearProject,
    );

  /** Also cancels a tag scan still running for the previous file. */
  const beginEmbeddedLyricsScan = (file: File) => {
    const token = ++loadTokenRef.current;
    setEmbeddedLines(null);
    if (!isMp3(file)) {
      setEmbeddedStatus('unsupported');
      return;
    }
    setEmbeddedStatus('checking');
    void detectEmbeddedLyrics(file, token);
  };

  const loadAudioFile = (
    file: File,
    { keepLyrics = false, storeAudio = true }: { keepLyrics?: boolean; storeAudio?: boolean } = {},
  ) => {
    beginEmbeddedLyricsScan(file);
    if (!keepLyrics) {
      resetLyricsState();
    }
    if (storeAudio) {
      rememberAudio(file);
    }
    player.loadFile(file);
  };

  const adoptFile = (file: File) => loadAudioFile(file);

  const adoptFileKeepingLyrics = (file: File) => loadAudioFile(file, { keepLyrics: true });

  // The restored file is already stored in IndexedDB, so avoid writing it again.
  const restoreAudio = (file: File) => loadAudioFile(file, { keepLyrics: true, storeAudio: false });

  const startNewProjectWithFile = (file: File) => {
    if (!isPlayableMedia(file)) {
      setSnackbar(
        `Drop audio or video to start a new project, or ${LYRICS_FORMATS} to replace the lyrics`,
      );
      return;
    }
    confirmNewProject(
      `This will remove the current audio, lyrics and timestamps and start a new project with "${file.name}".`,
      () => adoptFile(file),
    );
  };

  const loadDroppedFile = (file: File) => {
    if (!isPlayableMedia(file)) {
      setSnackbar('That file type cannot be played');
      return;
    }
    if (!hasContent) {
      adoptFile(file);
      return;
    }
    // On the landing screen existing content can only come from a saved
    // project whose audio could not be restored. Dropping audio resumes it.
    if (screen === 'upload') {
      adoptFileKeepingLyrics(file);
      return;
    }
    setConfirmState({
      title: 'Replace current project?',
      message:
        'This will discard the current audio, lyrics and timestamps and load the dropped file instead.',
      confirmLabel: 'Replace',
      secondaryLabel: 'Use existing',
      secondaryAction: () => adoptFileKeepingLyrics(file),
      action: () => adoptFile(file),
    });
  };

  const handleDroppedFile = (file: File) => {
    if (screen === 'upload') {
      loadDroppedFile(file);
      return;
    }
    if (isLyricsFile(file)) {
      void importFile(file);
      return;
    }
    if (screen === 'choose') {
      setSnackbar(`Only ${LYRICS_FORMATS} files can be imported here`);
      return;
    }
    startNewProjectWithFile(file);
  };

  return {
    importFile,
    openImport,
    selectLrclib,
    exportLyrics,
    copyPlain,
    copyTimed,
    applyPastedLrc,
    convertPastedLrc,
    reset,
    newProject,
    restoreAudio,
    loadDroppedFile,
    handleDroppedFile,
    embeddedLyricsStatus: embeddedStatus,
    importEmbeddedLyrics,
  };
}
