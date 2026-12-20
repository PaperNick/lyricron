import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CircularProgress,
  CssBaseline,
  Snackbar,
  ThemeProvider,
  Typography,
  useMediaQuery,
} from '@mui/material';
import type { AppScreen, LinePulse, LinePulseDirection, MobileTab, PendingConfirm } from './types';
import { useAudioPlayer } from './modules/player/useAudioPlayer';
import { useAnnotationStore } from './modules/editor/useAnnotationStore';
import { useLineSelection } from './modules/editor/useLineSelection';
import { useSelectionActions } from './modules/editor/useSelectionActions';
import { useLineActions } from './modules/editor/useLineActions';
import { useIsMobile } from './hooks/useIsMobile';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useFileDrop } from './modules/import/useFileDrop';
import { useBeforeUnload } from './hooks/useBeforeUnload';
import { useProjectPersistence } from './hooks/useProjectPersistence';
import { useProjectActions } from './hooks/useProjectActions';
import { useE2eHandle } from './hooks/useE2eHandle';
import { useStoredProjectAudio } from './hooks/useStoredProjectAudio';
import { useAddLyricsPrompt } from './hooks/useAddLyricsPrompt';
import { usePlaybackActiveIndex, usePlaybackReached } from './hooks/usePlaybackClock';
import { hasLyrics } from './lib/plain';
import { formatClock } from './lib/time';
import { loadThemeMode, loadSavedProject, saveThemeMode } from './lib/storage';
import { AddLyricsDialog } from './modules/import/AddLyricsDialog';
import { ConfirmDialog } from './modules/app/ConfirmDialog';
import { LrcPasteDialog } from './modules/import/LrcPasteDialog';
import { KeyboardShortcutsDialog } from './modules/app/KeyboardShortcutsDialog';
import { ExportDialog } from './modules/app/ExportDialog';
import { LineDialog } from './modules/editor/LineDialog';
import { PlaybackDialog } from './modules/player/PlaybackDialog';
import { Icon } from './components/icons/Icon';
import { TopBar } from './modules/app/TopBar';
import { UploadScreen } from './modules/app/UploadScreen';
import { EditorScreen } from './modules/app/EditorScreen';
import { SplashScreen } from './modules/app/SplashScreen';
import { shouldShowSplash } from './modules/app/splashAnimation';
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

function getScreen(hasAudio: boolean): AppScreen {
  return hasAudio ? 'editor' : 'upload';
}

function dropTitle(screen: AppScreen, hasContent: boolean): string {
  if (screen === 'upload') {
    return 'Drop the file to load it';
  }
  if (hasContent) {
    return 'Drop media for a new project, or lyrics to replace them';
  }
  return 'Drop lyrics to import them, or media to change the audio';
}

function splashStatusText(hasSavedProject: boolean): string {
  if (hasSavedProject) {
    return 'Restoring your project…';
  }
  return 'Getting things ready…';
}

export default function App() {
  const [themeMode, setThemeMode] = useState<ThemeMode>(loadThemeMode);
  const prefersDark = useMediaQuery('(prefers-color-scheme: dark)');
  const resolvedMode = themeMode === 'system' ? (prefersDark ? 'dark' : 'light') : themeMode;
  const theme = useMemo(() => createAppTheme(resolvedMode), [resolvedMode]);

  useEffect(() => {
    saveThemeMode(themeMode);
  }, [themeMode]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppShell themeMode={themeMode} onThemeChange={setThemeMode} />
    </ThemeProvider>
  );
}

interface AppShellProps {
  themeMode: ThemeMode;
  onThemeChange: (mode: ThemeMode) => void;
}

function AppShell({ themeMode, onThemeChange }: AppShellProps) {
  const isMobile = useIsMobile();
  const [initialProject] = useState(loadSavedProject);
  const { lines: initialLines, audioName: initialAudioName } = initialProject;
  const audioRef = useRef<HTMLAudioElement>(null);
  const [snackbar, setSnackbar] = useState<string | null>(null);
  const [splashActive, setSplashActive] = useState(shouldShowSplash);
  const handleFallback = useCallback(() => {
    setSnackbar(
      "This file couldn't be decoded in-browser, so a fallback player is used. Timing may drift on variable-bitrate audio.",
    );
  }, []);
  const player = useAudioPlayer(audioRef, handleFallback);
  const { getTime, subscribeTime, seek, hasStarted } = player;
  const store = useAnnotationStore(initialLines);

  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<MobileTab>('lyrics');
  const [playbackOpen, setPlaybackOpen] = useState(false);
  const [lineDialogIndex, setLineDialogIndex] = useState<number | null>(null);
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

  const {
    annotate,
    setTimeToNow,
    shiftLine,
    shiftLast,
    deleteLastTime,
    jumpTimedLine,
    seekToLine,
    playFromLine,
  } = useLineActions({
    store,
    nextIndex,
    previousTime,
    hasStarted,
    isPlaying: player.isPlaying,
    isMobile,
    getTime,
    seek,
    togglePlay: player.toggle,
    triggerPulse,
    setMobileTab,
  });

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

  const screen = getScreen(player.fileName !== null);

  const {
    importFile,
    openImport,
    selectLrclib,
    exportLyrics,
    copyExport,
    applyPastedLrc,
    convertPastedLrc,
    reset,
    newProject,
    restoreAudio,
    loadStartScreenFile,
    handleDroppedFile,
    embeddedLyricsStatus,
    importEmbeddedLyrics,
  } = useProjectActions({
    store,
    player,
    screen,
    hasContent,
    savedAudioName: initialAudioName,
    isMobile,
    importInputRef,
    setMobileTab,
    setSnackbar,
    setConfirmState,
    setHoveredIndex,
  });

  const { checking: isRestoringAudio, file: storedAudio } = useStoredProjectAudio(initialAudioName);
  const {
    open: addLyricsOpen,
    show: openAddLyrics,
    hide: closeAddLyrics,
  } = useAddLyricsPrompt({
    fileName: player.fileName,
    restoring: isRestoringAudio,
    hasContent,
  });

  /** Moves the caret into the Lyrics pane (after Add lyrics closes, so focus isn't taken back). */
  const focusLyricsEditor = useCallback(() => {
    setMobileTab('lyrics');
    window.setTimeout(() => {
      document.querySelector<HTMLTextAreaElement>('[data-lyrics-editor]')?.focus();
    }, 0);
  }, [setMobileTab]);

  const openPlayback = useCallback(() => setPlaybackOpen(true), []);

  const handlePlayFromLine = useCallback(
    (index: number) => {
      playFromLine(index);
      setLineDialogIndex(null);
    },
    [playFromLine],
  );

  const handleClearLine = useCallback(
    (index: number) => {
      store.clearTime(index);
      // The button disables itself once the line is untimed, which would strand focus.
      setLineDialogIndex(null);
    },
    [store],
  );

  // Keep the saved audio name while its file is missing so the upload notice
  // still names it; clear it once the project no longer has content.
  const savedAudioName = player.fileName ?? (hasContent ? initialAudioName : null);
  useProjectPersistence(lines, savedAudioName, !isRestoringAudio);

  const dragActive = useFileDrop((file) => {
    if (isRestoringAudio) {
      return;
    }
    closeAddLyrics();
    handleDroppedFile(file);
  });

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
          savedLines={lines}
          onReopen={storedAudio ? () => restoreAudio(storedAudio) : undefined}
          hasSavedContent={hasContent}
          onFile={loadStartScreenFile}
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
        onPasteLrc={setPendingLrcText}
        onAnnotate={annotate}
        onJumpLine={jumpTimedLine}
        onAddLyrics={openAddLyrics}
        onOpenLine={setLineDialogIndex}
        onOpenPlayback={openPlayback}
      />
    );
  };

  return (
    <Root>
      <audio ref={audioRef} hidden />
      {screen === 'editor' && (
        <TopBar
          isMobile={isMobile}
          themeMode={themeMode}
          screen={screen}
          busy={isRestoringAudio}
          hasContent={hasContent}
          allTimed={lines.length > 0 && nextIndex === -1}
          canUndo={store.canUndo}
          canRedo={store.canRedo}
          importInputRef={importInputRef}
          onNew={newProject}
          onUndo={store.undo}
          onRedo={store.redo}
          onShowShortcuts={() => setShortcutsOpen(true)}
          onOpenPlayback={openPlayback}
          onThemeChange={onThemeChange}
          subtitle={player.fileName}
          onExport={() => setExportOpen(true)}
          onReset={reset}
          onImportFile={importFile}
        />
      )}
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
        lines={lines}
        onClose={() => setExportOpen(false)}
        onCopy={copyExport}
        onDownload={(format) => {
          exportLyrics(format);
          setExportOpen(false);
        }}
      />

      <AddLyricsDialog
        open={addLyricsOpen && screen === 'editor'}
        onClose={closeAddLyrics}
        fileName={player.fileName}
        embeddedLyricsStatus={embeddedLyricsStatus}
        onLoadEmbeddedLyrics={importEmbeddedLyrics}
        onSelectLrclib={selectLrclib}
        onImport={openImport}
        onManual={focusLyricsEditor}
      />

      <LineDialog
        index={lineDialogIndex}
        line={lineDialogIndex === null ? null : (lines[lineDialogIndex] ?? null)}
        canSetTime={hasStarted}
        onClose={() => setLineDialogIndex(null)}
        onShift={shiftLine}
        onSetTimeToNow={setTimeToNow}
        onPlayFrom={handlePlayFromLine}
        onClear={handleClearLine}
      />

      <PlaybackDialog
        open={playbackOpen}
        onClose={() => setPlaybackOpen(false)}
        playbackRate={player.playbackRate}
        onRateChange={player.setPlaybackRate}
        onShiftAll={store.shiftAll}
        canUndo={store.canUndo}
        onUndo={store.undo}
        hasTimedLines={timedLines.length > 0}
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

      {splashActive && (
        <SplashScreen
          ready={!isRestoringAudio}
          statusText={splashStatusText(initialAudioName !== null || hasContent)}
          onDone={() => setSplashActive(false)}
        />
      )}

      {dragActive && (
        <DropOverlay>
          <OverlayContent spacing={1.5}>
            <OverlayIcon>
              <Icon name="drag-accept" size={64} />
            </OverlayIcon>
            <OverlayTitle variant="h6">{dropTitle(screen, hasContent)}</OverlayTitle>
          </OverlayContent>
        </DropOverlay>
      )}
    </Root>
  );
}
