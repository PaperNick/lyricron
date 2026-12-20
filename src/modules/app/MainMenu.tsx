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
import { Icon } from '../../components/icons/Icon';
import { StyleRow, Swatch } from './TopBar.styles';

const THEME_LABELS: Record<ThemeMode, string> = {
  system: 'Theme: System',
  light: 'Theme: Light',
  dark: 'Theme: Dark',
};

const THEME_MODES: ThemeMode[] = ['system', 'light', 'dark'];

/**
 * @property disabled MenuList passes `autoFocus`/`tabIndex`/`disabled` to its children; none
 * belong on the <li>.
 */
interface StyleSwitcherProps {
  themeMode: ThemeMode;
  onThemeChange: (mode: ThemeMode) => void;
  disabled?: boolean;
}

/** Picks System / Light / Dark. `disabled` only keeps the menu from focusing this row first. */
function StyleSwitcher({ themeMode, onThemeChange }: StyleSwitcherProps) {
  return (
    <StyleRow role="group" aria-label="Style">
      {THEME_MODES.map((mode) => (
        <Tooltip key={mode} title={THEME_LABELS[mode].replace('Theme: ', '')}>
          <Swatch
            type="button"
            $mode={mode}
            aria-label={THEME_LABELS[mode]}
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
      <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={closeMenu}>
        <StyleSwitcher disabled themeMode={themeMode} onThemeChange={onThemeChange} />
        <Divider />
        <MenuItem
          disabled={busy || (screen === 'upload' && !hasContent)}
          onClick={() => runMenuAction(onNew)}
          sx={{ fontWeight: 500 }}
        >
          <ListItemIcon>
            <Icon name="add" />
          </ListItemIcon>
          <ListItemText>New project</ListItemText>
        </MenuItem>
        <MenuItem disabled={busy || !canUndo} onClick={() => runMenuAction(onUndo)}>
          <ListItemIcon>
            <Icon name="undo" />
          </ListItemIcon>
          <ListItemText>Undo</ListItemText>
        </MenuItem>
        {isMobile && (
          <MenuItem disabled={busy || !canRedo} onClick={() => runMenuAction(onRedo)}>
            <ListItemIcon>
              <Icon name="redo" />
            </ListItemIcon>
            <ListItemText>Redo</ListItemText>
          </MenuItem>
        )}
        <MenuItem onClick={() => runMenuAction(onShowShortcuts)}>
          <ListItemIcon>
            <Icon name="keyboard" />
          </ListItemIcon>
          <ListItemText>Keyboard shortcuts</ListItemText>
        </MenuItem>
        <MenuItem disabled={busy || !inEditor} onClick={() => runMenuAction(onOpenPlayback)}>
          <ListItemIcon>
            <Icon name="settings" />
          </ListItemIcon>
          <ListItemText>Speed &amp; shift all</ListItemText>
        </MenuItem>
        <Divider />
        <MenuItem
          disabled={busy || !inEditor}
          onClick={() => runMenuAction(onReset)}
          sx={{ color: 'adw.destructive' }}
        >
          <ListItemIcon>
            <Icon name="clear-all" />
          </ListItemIcon>
          <ListItemText>Clear everything</ListItemText>
        </MenuItem>
      </Menu>
    </>
  );
}
