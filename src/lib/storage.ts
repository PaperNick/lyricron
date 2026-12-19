import type { SavedProject } from '../types';
import type { ThemeMode } from '../theme';

const PROJECT_STORAGE_KEY = 'lyricron-v1';
const THEME_STORAGE_KEY = 'lyricron-theme';

export function loadThemeMode(): ThemeMode {
  const stored = localStorage.getItem(THEME_STORAGE_KEY);
  return stored === 'light' || stored === 'dark' || stored === 'system' ? stored : 'system';
}

export function saveThemeMode(mode: ThemeMode): void {
  localStorage.setItem(THEME_STORAGE_KEY, mode);
}

function createEmptyProject(): SavedProject {
  return { audioName: null, lines: [] };
}

export function loadSavedProject(): SavedProject {
  try {
    const raw = localStorage.getItem(PROJECT_STORAGE_KEY);
    if (!raw) {
      return createEmptyProject();
    }
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) {
      return createEmptyProject();
    }
    const project = parsed as Partial<SavedProject>;
    return {
      audioName: typeof project.audioName === 'string' ? project.audioName : null,
      lines: Array.isArray(project.lines) ? project.lines : [],
    };
  } catch {
    return createEmptyProject();
  }
}

export function saveProject(project: SavedProject): void {
  try {
    localStorage.setItem(PROJECT_STORAGE_KEY, JSON.stringify(project));
  } catch {
    // Storage can be unavailable or full; persistence is best-effort.
  }
}
