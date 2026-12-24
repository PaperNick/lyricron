import { useState } from 'react';
import {
  Divider,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Tooltip,
} from '@mui/material';
import type { AppScreen } from '../../types';
import type { ThemeMode } from '../../theme';
import { PLAYBACK_DIALOG_TITLE } from '../../config/ui';
import { Icon } from '../../components/icons/Icon';
import type { IconName } from '../../components/icons/Icon';
import { StyleRow, Swatch } from './TopBar.styles';

const THEME_NAMES: Record<ThemeMode, string> = {
  system: 'System',
  light: 'Light',
  dark: 'Dark',
};

const THEME_MODES: ThemeMode[] = ['system', 'light', 'dark'];

interface StyleSwitcherProps {
  themeMode: ThemeMode;
  onThemeChange: (mode: ThemeMode) => void;
}

/** Picks System / Light / Dark. */
function StyleSwitcher({ themeMode, onThemeChange }: StyleSwitcherProps) {
  return (
    <StyleRow role="group" aria-label="Style">
      {THEME_MODES.map((mode) => (
        <Tooltip key={mode} title={THEME_NAMES[mode]}>
          <Swatch
            type="button"
            $mode={mode}
            aria-label={`Theme: ${THEME_NAMES[mode]}`}
            aria-pressed={themeMode === mode}
            onClick={() => onThemeChange(mode)}
          >
            <span className="swatch-check">
              <Icon name="check" size={12} />
            </span>
          </Swatch>
        </Tooltip>
      ))}
    </StyleRow>
  );
}

interface MenuActionProps {
  icon: IconName;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  emphasis?: boolean;
  destructive?: boolean;
}

/** A single menu row with its icon, label and action. */
function MenuAction({
  icon,
  label,
  onClick,
  disabled = false,
  emphasis = false,
  destructive = false,
}: MenuActionProps) {
  return (
    <MenuItem
      disabled={disabled}
      onClick={onClick}
      sx={{
        ...(emphasis && { fontWeight: 500 }),
        ...(destructive && { color: 'adw.destructive' }),
      }}
    >
      <ListItemIcon>
        <Icon name={icon} />
      </ListItemIcon>
      <ListItemText>{label}</ListItemText>
    </MenuItem>
  );
}

interface Props {
  isMobile: boolean;
  themeMode: ThemeMode;
  screen: AppScreen;
  busy: boolean;
  hasContent: boolean;
  canUndo: boolean;
  canRedo: boolean;
  onNew: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onShowShortcuts: () => void;
  onOpenPlayback: () => void;
  onThemeChange: (mode: ThemeMode) => void;
  onReset: () => void;
}

/** Headerbar hamburger with project, history, settings and theme actions. */
export function MainMenu({
  isMobile,
  themeMode,
  screen,
  busy,
  hasContent,
  canUndo,
  canRedo,
  onNew,
  onUndo,
  onRedo,
  onShowShortcuts,
  onOpenPlayback,
  onThemeChange,
  onReset,
}: Props) {
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const closeMenu = () => setMenuAnchor(null);
  const runMenuAction = (action: () => void) => {
    closeMenu();
    action();
  };
  const inEditor = screen === 'editor';
  const editorActionDisabled = busy || !inEditor;
  const newProjectDisabled = busy || (screen === 'upload' && !hasContent);

  return (
    <>
      <Tooltip title="Main menu">
        <IconButton
          onClick={(event) => setMenuAnchor(event.currentTarget)}
          aria-label={isMobile ? 'More actions' : 'Main menu'}
          aria-haspopup="menu"
        >
          <Icon name="menu" />
        </IconButton>
      </Tooltip>
      <Menu anchorEl={menuAnchor} open={menuAnchor !== null} onClose={closeMenu}>
        <StyleSwitcher themeMode={themeMode} onThemeChange={onThemeChange} />
        <Divider />
        <MenuAction
          icon="add"
          label="New project"
          disabled={newProjectDisabled}
          onClick={() => runMenuAction(onNew)}
          emphasis
        />
        <MenuAction
          icon="undo"
          label="Undo"
          disabled={busy || !canUndo}
          onClick={() => runMenuAction(onUndo)}
        />
        <MenuAction
          icon="redo"
          label="Redo"
          disabled={busy || !canRedo}
          onClick={() => runMenuAction(onRedo)}
        />
        <MenuAction
          icon="keyboard"
          label="Keyboard shortcuts"
          onClick={() => runMenuAction(onShowShortcuts)}
        />
        <MenuAction
          icon="settings"
          label={PLAYBACK_DIALOG_TITLE}
          disabled={editorActionDisabled}
          onClick={() => runMenuAction(onOpenPlayback)}
        />
        <Divider />
        <MenuAction
          icon="clear-all"
          label="Clear everything"
          disabled={editorActionDisabled}
          onClick={() => runMenuAction(onReset)}
          destructive
        />
      </Menu>
    </>
  );
}
