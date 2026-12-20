import type { RefObject } from 'react';
import type {
  AppScreen,
  EmbeddedLyricsStatus,
  LyricLine,
  MobileTab,
  PendingConfirm,
} from '../types';
import type { AnnotationStore } from '../modules/editor/useAnnotationStore';
import type { AudioPlayer } from '../modules/player/useAudioPlayer';
import { describeLines } from '../lib/lyricsSummary';
import { useEmbeddedLyrics } from '../modules/import/useEmbeddedLyrics';
import { useLyricsTransfer } from './useLyricsTransfer';
import type { LyricsTransfer } from './useLyricsTransfer';
import { useProjectLifecycle } from './useProjectLifecycle';
import type { ProjectLifecycle } from './useProjectLifecycle';

interface ProjectActionsOptions {
  store: AnnotationStore;
  player: AudioPlayer;
  screen: AppScreen;
  hasContent: boolean;
  savedAudioName: string | null;
  isMobile: boolean;
  importInputRef: RefObject<HTMLInputElement | null>;
  setMobileTab: (tab: MobileTab) => void;
  setSnackbar: (message: string | null) => void;
  setConfirmState: (state: PendingConfirm | null) => void;
  setHoveredIndex: (index: number | null) => void;
}

export interface ProjectActions extends LyricsTransfer, ProjectLifecycle {
  embeddedLyricsStatus: EmbeddedLyricsStatus;
  importEmbeddedLyrics: () => void;
}

export function useProjectActions({
  store,
  player,
  screen,
  hasContent,
  savedAudioName,
  isMobile,
  importInputRef,
  setMobileTab,
  setSnackbar,
  setConfirmState,
  setHoveredIndex,
}: ProjectActionsOptions): ProjectActions {
  const applyImportedLines = (imported: LyricLine[], message: string) => {
    store.replaceLines(imported);
    if (isMobile) {
      setMobileTab('timing');
    }
    setSnackbar(message);
  };

  const embedded = useEmbeddedLyrics({
    onImport: (imported) =>
      applyImportedLines(imported, `Imported ${describeLines(imported)} lines from MP3 tags`),
  });

  const transfer = useLyricsTransfer({
    store,
    audioName: player.fileName,
    hasContent,
    importInputRef,
    applyImportedLines,
    setSnackbar,
    setConfirmState,
  });

  const lifecycle = useProjectLifecycle({
    store,
    player,
    screen,
    hasContent,
    savedAudioName,
    importFile: transfer.importFile,
    scanEmbeddedLyrics: embedded.scan,
    resetEmbeddedLyrics: embedded.reset,
    setMobileTab,
    setSnackbar,
    setConfirmState,
    setHoveredIndex,
  });

  return {
    ...transfer,
    ...lifecycle,
    embeddedLyricsStatus: embedded.status,
    importEmbeddedLyrics: embedded.importLines,
  };
}
