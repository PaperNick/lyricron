import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CircularProgress,
  CssBaseline,
  Snackbar,
  ThemeProvider,
  Typography,
  useMediaQuery,
} from '@mui/material';
import type {
  AppScreen,
  LinePulse,
  LinePulseDirection,
  LyricLine,
  MobileTab,
  PendingConfirm,
} from './types';
import { useAudioPlayer } from './modules/player/useAudioPlayer';
import { useAnnotationStore } from './modules/editor/useAnnotationStore';
import { useLineSelection } from './modules/editor/useLineSelection';
import { useSelectionActions } from './modules/editor/useSelectionActions';
import { useIsMobile } from './hooks/useIsMobile';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useFileDrop } from './modules/import/useFileDrop';
import { useBeforeUnload } from './hooks/useBeforeUnload';
import { useProjectPersistence } from './hooks/useProjectPersistence';
import { useProjectActions } from './hooks/useProjectActions';
import { useE2eHandle } from './hooks/useE2eHandle';
import { useRestoreProjectAudio } from './hooks/useRestoreProjectAudio';
import { usePlaybackActiveIndex, usePlaybackReached } from './hooks/usePlaybackClock';
import { hasLyrics } from './lib/plain';
import { formatClock } from './lib/time';
import { loadThemeMode, loadSavedProject, saveThemeMode } from './lib/storage';
import { LrclibSearchDialog } from './modules/import/LrclibSearchDialog';
import { ConfirmDialog } from './modules/app/ConfirmDialog';
import { LrcPasteDialog } from './modules/import/LrcPasteDialog';
import { KeyboardShortcutsDialog } from './modules/app/KeyboardShortcutsDialog';
import { ExportDialog } from './modules/app/ExportDialog';
import { TopBar } from './modules/app/TopBar';
import { UploadScreen } from './modules/app/UploadScreen';
import { ChooseScreen } from './modules/app/ChooseScreen';
import { EditorScreen } from './modules/app/EditorScreen';
import {
  Content,
  DropOverlay,
  LoadingScreen,
  OverlayContent,
  OverlayIcon,
  OverlayTitle,
  Root,
} from './App.styles';
import { createAppTheme } from './theme';
import type { ThemeMode } from './theme';

const RESTART_THRESHOLD_SECONDS = 1;

function lastTimedIndex(lines: LyricLine[]): number {
  return lines.findLastIndex((line) => line.time !== null);
}

function getScreen(hasAudio: boolean, lyricsReady: boolean): AppScreen {
  if (!hasAudio) {
    return 'upload';
  }
  if (!lyricsReady) {
    return 'choose';
  }
  return 'editor';
}

const DROP_TITLES: Record<AppScreen, string> = {
  upload: 'Drop the file to load it',
  choose: 'Drop the lyrics file to import it',
  editor: 'Drop media for a new project, or lyrics to replace them',
};

export default function App() {
  const [themeMode, setThemeMode] = useState<ThemeMode>(loadThemeMode);
  const prefersDark = useMediaQuery('(prefers-color-scheme: dark)');
  const resolvedMode = themeMode === 'system' ? (prefersDark ? 'dark' : 'light') : themeMode;
  const theme = useMemo(() => createAppTheme(resolvedMode), [resolvedMode]);

  useEffect(() => {
    saveThemeMode(themeMode);
  }, [themeMode]);

  const cycleTheme = () =>
    setThemeMode((current) =>
      current === 'system' ? 'light' : current === 'light' ? 'dark' : 'system',
    );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppShell themeMode={themeMode} onCycleTheme={cycleTheme} />
    </ThemeProvider>
  );
}

interface AppShellProps {
  themeMode: ThemeMode;
  onCycleTheme: () => void;
}

function AppShell({ themeMode, onCycleTheme }: AppShellProps) {
  const isMobile = useIsMobile();
  const [initialProject] = useState(loadSavedProject);
  const { lines: initialLines, audioName: initialAudioName } = initialProject;
  const audioRef = useRef<HTMLAudioElement>(null);
  const [snackbar, setSnackbar] = useState<string | null>(null);
  const handleFallback = useCallback(() => {
    setSnackbar(
      "This file couldn't be decoded in-browser, so a fallback player is used. Timing may drift on variable-bitrate audio.",
    );
  }, [setSnackbar]);
  const player = useAudioPlayer(audioRef, handleFallback);
  const { getTime, subscribeTime, seek, hasStarted } = player;
  const store = useAnnotationStore(initialLines);

  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<MobileTab>('lyrics');
  const [lyricsReady, setLyricsReady] = useState(() => hasLyrics(initialLines));
  const [lrclibOpen, setLrclibOpen] = useState(false);
  const [confirmState, setConfirmState] = useState<PendingConfirm | null>(null);
  const [pendingLrcText, setPendingLrcText] = useState<string | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [pulse, setPulse] = useState<LinePulse | null>(null);
  const pulseTimer = useRef<number | undefined>(undefined);
  const importInputRef = useRef<HTMLInputElement>(null);

  const triggerPulse = useCallback((indices: number[], direction: LinePulseDirection) => {
    setPulse((current) => ({
      indices,
      direction,
      nonce: (current?.nonce ?? 0) + 1,
    }));
    window.clearTimeout(pulseTimer.current);
    pulseTimer.current = window.setTimeout(() => setPulse(null), 700);
  }, []);

  useEffect(() => () => window.clearTimeout(pulseTimer.current), []);

  const { lines } = store;
  const selection = useLineSelection(lines);
  const timedLines = useMemo(() => lines.filter((line) => line.time !== null), [lines]);

  const hasRealLyrics = useMemo(() => hasLyrics(lines), [lines]);
  const hasContent = useMemo(
    () => hasRealLyrics || lines.some((line) => line.time !== null),
    [hasRealLyrics, lines],
  );

  // The next line to annotate is simply the first one without a timestamp.
  // Blank lines are included so instrumental gaps can be timed too.
  const nextIndex = useMemo(() => lines.findIndex((line) => line.time === null), [lines]);

  // The line being annotated must come after the last timed line *before* it,
  // not after the globally-last timestamp (there may be gaps from deleted lines).
  const previousTime = useMemo(() => {
    let max = -Infinity;
    for (let lineIndex = 0; lineIndex < nextIndex; lineIndex++) {
      const time = lines[lineIndex]?.time;
      if (time !== null && time !== undefined && time > max) {
        max = time;
      }
    }
    return max;
  }, [lines, nextIndex]);

  const activeIndex = usePlaybackActiveIndex(lines, getTime, subscribeTime);

  const selectionActions = useSelectionActions({
    selection,
    store,
    activeIndex,
    getCurrentTime: getTime,
    hasStarted,
    seek,
    triggerPulse,
    notify: setSnackbar,
  });

  const canAnnotate = usePlaybackReached(
    getTime,
    subscribeTime,
    previousTime,
    hasStarted && nextIndex !== -1,
  );

  const annotateHint = useMemo(() => {
    if (nextIndex === -1) {
      return 'All lines are annotated';
    }
    if (!hasStarted) {
      return 'Press Play to start annotating';
    }
    if (!canAnnotate) {
      return `Play past ${formatClock(previousTime)} to annotate the next line`;
    }
    return '';
  }, [nextIndex, hasStarted, canAnnotate, previousTime]);

  const annotate = useCallback(() => {
    if (nextIndex === -1 || !hasStarted) {
      return;
    }
    const time = getTime();
    if (time <= previousTime) {
      return;
    }
    store.setTime(nextIndex, time);
    if (isMobile) {
      setMobileTab('timed');
    }
  }, [nextIndex, hasStarted, getTime, previousTime, store, isMobile]);

  const setTimeToNow = useCallback(
    (index: number) => {
      if (!hasStarted) {
        return;
      }
      store.setTime(index, getTime());
      triggerPulse([index], 'now');
    },
    [hasStarted, getTime, store, triggerPulse],
  );

  const shiftLine = useCallback(
    (index: number, delta: number) => {
      const time = store.lines[index]?.time;
      if (time === null || time === undefined) {
        return;
      }
      const next = Math.max(0, time + delta);
      if (next === time) {
        return;
      }
      store.setTime(index, next);
      triggerPulse([index], delta < 0 ? 'earlier' : 'later');
      // Keep the playhead on the line when a nudge pushes it past it.
      const current = getTime();
      if (time <= current && next > current) {
        seek(next);
      }
    },
    [store, getTime, seek, triggerPulse],
  );

  const shiftLast = useCallback(
    (delta: number) => {
      const index = lastTimedIndex(store.lines);
      if (index !== -1) {
        shiftLine(index, delta);
      }
    },
    [store.lines, shiftLine],
  );

  const deleteLastTime = useCallback(() => {
    const index = lastTimedIndex(store.lines);
    if (index !== -1) {
      store.clearTime(index);
    }
  }, [store]);

  const jumpTimedLine = useCallback(
    (direction: 1 | -1) => {
      const times = store.lines
        .filter((line) => line.time !== null)
        .map((line) => line.time as number);
      if (times.length === 0) {
        return;
      }

      const epsilon = 0.05;
      const current = getTime();

      if (direction > 0) {
        const next = times.find((time) => time > current + epsilon);
        if (next !== undefined) {
          seek(next);
        }
        return;
      }

      // Find the line currently playing (the last one that started at or before now).
      let currentLineIndex = -1;
      for (let lineIndex = 0; lineIndex < times.length; lineIndex++) {
        if (times[lineIndex] <= current + epsilon) {
          currentLineIndex = lineIndex;
        } else {
          break;
        }
      }

      if (currentLineIndex < 0) {
        seek(0);
        return;
      }

      // Just after a line started -> go to the previous line; otherwise restart it.
      const nearLineStart = current - times[currentLineIndex] < RESTART_THRESHOLD_SECONDS;
      const targetIndex = nearLineStart ? currentLineIndex - 1 : currentLineIndex;
      seek(targetIndex >= 0 ? times[targetIndex] : 0);
    },
    [store.lines, getTime, seek],
  );

  const seekToLine = useCallback(
    (index: number) => {
      const time = store.lines[index]?.time;
      if (time !== null && time !== undefined) {
        seek(time);
      }
    },
    [store.lines, seek],
  );

  useKeyboardShortcuts({
    toggle: player.toggle,
    annotate,
    undo: store.undo,
    redo: store.redo,
    shiftLast,
    deleteLast: deleteLastTime,
    jumpTimedLine,
    seek,
    getCurrentTime: getTime,
    showHelp: () => setShortcutsOpen(true),
    activeIndex,
    shiftLine,
    deleteLine: store.clearTime,
    setTimeToNow,
    isSelecting: selection.isSelecting,
    extendSelection: selectionActions.extend,
    dismissSelection: selection.clear,
    shiftSelection: selectionActions.shift,
    clearSelectionTimes: selectionActions.clearTimes,
  });

  useE2eHandle(player);

  const screen = getScreen(player.fileName !== null, lyricsReady);

  const {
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
    embeddedLyricsStatus,
    importEmbeddedLyrics,
  } = useProjectActions({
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
  });

  const isRestoringAudio = useRestoreProjectAudio(initialAudioName, restoreAudio);

  // Keep the saved audio name while its file is missing so the upload notice
  // still names it; clear it once the project no longer has content.
  const savedAudioName = player.fileName ?? (hasContent ? initialAudioName : null);
  useProjectPersistence(lines, savedAudioName, !isRestoringAudio);

  const dragActive = useFileDrop((file) => {
    if (isRestoringAudio) {
      return;
    }
    handleDroppedFile(file);
  });
  const dropTitle = DROP_TITLES[screen];

  useBeforeUnload(screen === 'editor');

  const renderScreen = () => {
    if (isRestoringAudio) {
      return (
        <LoadingScreen>
          <CircularProgress size={28} />
          <Typography variant="body2" color="text.secondary">
            Restoring project…
          </Typography>
        </LoadingScreen>
      );
    }

    if (screen === 'upload') {
      return (
        <UploadScreen
          fileName={player.fileName}
          savedAudioName={initialAudioName}
          hasSavedContent={hasContent}
          onFile={loadDroppedFile}
        />
      );
    }

    if (screen === 'choose') {
      return (
        <ChooseScreen
          onManual={() => setLyricsReady(true)}
          onSearch={() => setLrclibOpen(true)}
          onImport={openImport}
          embeddedLyricsStatus={embeddedLyricsStatus}
          onLoadEmbeddedLyrics={importEmbeddedLyrics}
        />
      );
    }

    return (
      <EditorScreen
        isMobile={isMobile}
        mobileTab={mobileTab}
        onMobileTabChange={setMobileTab}
        lines={lines}
        timedLines={timedLines}
        hoveredIndex={hoveredIndex}
        activeIndex={activeIndex}
        nextIndex={nextIndex}
        pulse={pulse}
        canAnnotate={canAnnotate}
        annotateHint={annotateHint}
        isDecoding={player.isDecoding}
        store={store}
        player={player}
        selection={selection}
        onShiftLine={shiftLine}
        onSeekLine={seekToLine}
        onSetTimeToNow={setTimeToNow}
        onShiftSelection={selectionActions.shift}
        onAlignSelection={selectionActions.alignToPlayhead}
        onClearSelectionTimes={selectionActions.clearTimes}
        onHoverLine={setHoveredIndex}
        onCopyPlain={copyPlain}
        onCopyTimed={copyTimed}
        onPasteLrc={setPendingLrcText}
        onAnnotate={annotate}
        onJumpLine={jumpTimedLine}
      />
    );
  };

  return (
    <Root>
      <audio ref={audioRef} hidden />
      <TopBar
        isMobile={isMobile}
        themeMode={themeMode}
        screen={screen}
        busy={isRestoringAudio}
        hasContent={hasContent}
        hasTimedLines={timedLines.length > 0}
        canUndo={store.canUndo}
        canRedo={store.canRedo}
        importInputRef={importInputRef}
        onNew={newProject}
        onUndo={store.undo}
        onRedo={store.redo}
        onShowShortcuts={() => setShortcutsOpen(true)}
        onCycleTheme={onCycleTheme}
        onExport={() => setExportOpen(true)}
        onReset={reset}
        onImportFile={importFile}
      />
      <Content>{renderScreen()}</Content>

      <Snackbar
        open={snackbar !== null}
        autoHideDuration={2500}
        onClose={() => setSnackbar(null)}
        message={snackbar ?? ''}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />

      <Snackbar
        open={player.decodingVisible}
        message="Decoding audio…"
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />

      <KeyboardShortcutsDialog open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />

      <ExportDialog
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        onExport={(format) => {
          exportLyrics(format);
          setExportOpen(false);
        }}
      />

      <LrclibSearchDialog
        open={lrclibOpen}
        onClose={() => setLrclibOpen(false)}
        onSelect={selectLrclib}
        fileName={player.fileName}
      />

      <ConfirmDialog
        open={confirmState !== null}
        title={confirmState?.title ?? ''}
        message={confirmState?.message ?? ''}
        confirmLabel={confirmState?.confirmLabel ?? 'Confirm'}
        secondaryLabel={confirmState?.secondaryLabel}
        onConfirm={() => {
          confirmState?.action();
          setConfirmState(null);
        }}
        onSecondary={() => {
          confirmState?.secondaryAction?.();
          setConfirmState(null);
        }}
        onCancel={() => setConfirmState(null)}
      />

      <LrcPasteDialog
        open={pendingLrcText !== null}
        onCancel={() => setPendingLrcText(null)}
        onConvert={() => {
          if (pendingLrcText !== null) {
            convertPastedLrc(pendingLrcText);
          }
          setPendingLrcText(null);
        }}
        onReplace={() => {
          if (pendingLrcText !== null) {
            applyPastedLrc(pendingLrcText);
          }
          setPendingLrcText(null);
        }}
      />

      {dragActive && (
        <DropOverlay>
          <OverlayContent spacing={1.5}>
            <OverlayIcon color="primary" />
            <OverlayTitle variant="h6">{dropTitle}</OverlayTitle>
          </OverlayContent>
        </DropOverlay>
      )}
    </Root>
  );
}
