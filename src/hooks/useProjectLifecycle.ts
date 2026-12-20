import { useRef } from 'react';
import type { AppScreen, MobileTab, PendingConfirm } from '../types';
import type { AnnotationStore } from '../modules/editor/useAnnotationStore';
import type { AudioPlayer } from '../modules/player/useAudioPlayer';
import { isLyricsFile, isPlayableMedia, LYRICS_FORMATS } from '../lib/media';
import { clearStoredAudio, saveStoredAudio } from '../lib/audioStorage';
import type { SaveStoredAudioResult } from '../lib/audioStorage';

const AUDIO_STORAGE_WARNINGS: Record<Exclude<SaveStoredAudioResult, 'stored'>, string> = {
  'too-large': 'This file is too large to auto-save; your lyrics are still saved',
  'insufficient-space':
    'Not enough browser storage to auto-save this file; your lyrics are still saved',
};

/**
 * @property savedAudioName The saved project's audio file name, so re-adding that very file resumes
 * without a prompt.
 */
interface ProjectLifecycleOptions {
  store: AnnotationStore;
  player: AudioPlayer;
  screen: AppScreen;
  hasContent: boolean;
  savedAudioName: string | null;
  importFile: (file?: File) => Promise<void>;
  scanEmbeddedLyrics: (file: File) => void;
  resetEmbeddedLyrics: () => void;
  setMobileTab: (tab: MobileTab) => void;
  setSnackbar: (message: string | null) => void;
  setConfirmState: (state: PendingConfirm | null) => void;
  setHoveredIndex: (index: number | null) => void;
}

export interface ProjectLifecycle {
  reset: () => void;
  newProject: () => void;
  restoreAudio: (file: File) => void;
  loadDroppedFile: (file: File) => void;
  handleDroppedFile: (file: File) => void;
}

/** Loading/restoring audio, routing drops, and starting or clearing projects. */
export function useProjectLifecycle({
  store,
  player,
  screen,
  hasContent,
  savedAudioName,
  importFile,
  scanEmbeddedLyrics,
  resetEmbeddedLyrics,
  setMobileTab,
  setSnackbar,
  setConfirmState,
  setHoveredIndex,
}: ProjectLifecycleOptions): ProjectLifecycle {
  const loadTokenRef = useRef(0);

  const resetLyricsState = () => {
    store.replaceLines([]);
    setHoveredIndex(null);
    setMobileTab('lyrics');
  };

  const rememberAudio = (file: File, token: number) => {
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
    resetEmbeddedLyrics();
    void clearStoredAudio();
  };

  const confirmNewProject = (message: string, action: () => void) =>
    setConfirmState({
      title: 'Start a new project?',
      message,
      confirmLabel: 'Start new project',
      action,
    });

  const newProject = () =>
    confirmNewProject(
      'This closes the current project and takes you back to the start. Export first if you want to keep the timestamps.',
      clearProject,
    );

  const loadAudioFile = (
    file: File,
    { keepLyrics = false, storeAudio = true }: { keepLyrics?: boolean; storeAudio?: boolean } = {},
  ) => {
    const token = ++loadTokenRef.current;
    scanEmbeddedLyrics(file);
    if (!keepLyrics) {
      resetLyricsState();
    }
    if (storeAudio) {
      rememberAudio(file, token);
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
    // Nothing to lose yet (audio loaded, no lyrics): swap the audio without asking.
    if (!hasContent) {
      adoptFile(file);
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
    // On the start screen the lyrics belong to the saved project. Adding that project's own audio
    // again resumes it; any other file asks first, so old lyrics never attach to a new song.
    const onStartScreen = screen === 'upload';
    if (onStartScreen && file.name === savedAudioName) {
      adoptFileKeepingLyrics(file);
      return;
    }
    setConfirmState({
      title: 'Replace current project?',
      message: onStartScreen
        ? `This will discard the saved lyrics and timestamps and start a new project with "${file.name}".`
        : 'This will discard the current audio, lyrics and timestamps and load the dropped file instead.',
      confirmLabel: 'Replace',
      secondaryLabel: 'Use existing',
      secondaryAction: () => adoptFileKeepingLyrics(file),
      action: () => adoptFile(file),
    });
  };

  const reset = () => {
    const clear = () => {
      player.pause();
      store.replaceLines([]);
    };

    // Nothing to lose: skip the confirmation.
    if (!hasContent) {
      clear();
      return;
    }

    setConfirmState({
      title: 'Clear everything?',
      message:
        'This removes all lyrics and timestamps from the project. You can undo it right after.',
      confirmLabel: 'Clear everything',
      action: clear,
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
    startNewProjectWithFile(file);
  };

  return { reset, newProject, restoreAudio, loadDroppedFile, handleDroppedFile };
}
