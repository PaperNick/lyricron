import type { RefObject } from 'react';
import { Button, IconButton, Tooltip } from '@mui/material';
import type { AppScreen } from '../../types';
import type { ThemeMode } from '../../theme';
import { LYRICS_ACCEPT } from '../../lib/media';
import { TooltipTarget } from '../../components/TooltipTarget';
import { Icon } from '../../components/icons/Icon';
import {
  Brand,
  BrandIcon,
  HeaderBar,
  HeaderEnd,
  HeaderStart,
  Linked,
  Subtitle,
  WindowTitle,
  WindowTitleText,
} from '../../App.styles';
import { MainMenu } from './MainMenu';

/**
 * @property subtitle Shown under the title, normally the audio file's name.
 * @property allTimed Every line has a timestamp, so Export becomes the suggested action.
 */
interface Props {
  isMobile: boolean;
  themeMode: ThemeMode;
  screen: AppScreen;
  subtitle: string | null;
  busy: boolean;
  hasContent: boolean;
  allTimed: boolean;
  canUndo: boolean;
  canRedo: boolean;
  importInputRef: RefObject<HTMLInputElement | null>;
  onNew: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onShowShortcuts: () => void;
  onOpenPlayback: () => void;
  onThemeChange: (mode: ThemeMode) => void;
  onExport: () => void;
  onReset: () => void;
  onImportFile: (file: File | undefined) => void;
}

export function TopBar({
  isMobile,
  themeMode,
  screen,
  subtitle,
  busy,
  hasContent,
  allTimed,
  canUndo,
  canRedo,
  importInputRef,
  onNew,
  onUndo,
  onRedo,
  onShowShortcuts,
  onOpenPlayback,
  onThemeChange,
  onExport,
  onReset,
  onImportFile,
}: Props) {
  const inEditor = screen === 'editor';
  const showDesktopEditorTools = inEditor && !isMobile;
  const canExport = !busy && inEditor && hasContent;

  return (
    <HeaderBar>
      <HeaderStart>
        {!isMobile && (inEditor || hasContent) && (
          <Tooltip title="Start a new project">
            <TooltipTarget>
              <Button
                variant="outlined"
                startIcon={<Icon name="add" />}
                disabled={busy}
                onClick={onNew}
              >
                New
              </Button>
            </TooltipTarget>
          </Tooltip>
        )}
        {showDesktopEditorTools && (
          <>
            <Linked>
              <Tooltip title="Undo (Ctrl+Z)">
                <TooltipTarget>
                  <IconButton onClick={onUndo} disabled={busy || !canUndo} aria-label="Undo">
                    <Icon name="undo" />
                  </IconButton>
                </TooltipTarget>
              </Tooltip>
              <Tooltip title="Redo (Ctrl+Shift+Z)">
                <TooltipTarget>
                  <IconButton onClick={onRedo} disabled={busy || !canRedo} aria-label="Redo">
                    <Icon name="redo" />
                  </IconButton>
                </TooltipTarget>
              </Tooltip>
            </Linked>
            <Tooltip title="Keyboard shortcuts (?)">
              <TooltipTarget>
                <IconButton onClick={onShowShortcuts} aria-label="Keyboard shortcuts">
                  <Icon name="keyboard" />
                </IconButton>
              </TooltipTarget>
            </Tooltip>
          </>
        )}
      </HeaderStart>

      <WindowTitle>
        <BrandIcon />
        <WindowTitleText>
          <Brand>Lyricron</Brand>
          {subtitle && inEditor && <Subtitle title={subtitle}>{subtitle}</Subtitle>}
        </WindowTitleText>
      </WindowTitle>

      <HeaderEnd>
        {inEditor && (
          <Tooltip title="Export timed lyrics">
            <TooltipTarget>
              <Button
                variant={allTimed ? 'contained' : 'outlined'}
                startIcon={<Icon name="save" />}
                disabled={!canExport}
                onClick={onExport}
                aria-label="Export"
              >
                {/* Icon only on narrow windows. */}
                {!isMobile && 'Export'}
              </Button>
            </TooltipTarget>
          </Tooltip>
        )}
        <MainMenu
          isMobile={isMobile}
          themeMode={themeMode}
          screen={screen}
          busy={busy}
          hasContent={hasContent}
          canUndo={canUndo}
          canRedo={canRedo}
          onNew={onNew}
          onUndo={onUndo}
          onRedo={onRedo}
          onShowShortcuts={onShowShortcuts}
          onOpenPlayback={onOpenPlayback}
          onThemeChange={onThemeChange}
          onReset={onReset}
        />
      </HeaderEnd>

      <input
        ref={importInputRef}
        type="file"
        accept={LYRICS_ACCEPT}
        hidden
        onChange={(event) => {
          onImportFile(event.target.files?.[0]);
          event.target.value = '';
        }}
      />
    </HeaderBar>
  );
}
