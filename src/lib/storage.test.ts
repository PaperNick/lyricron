import { afterEach, describe, expect, it, vi } from 'vitest';
import type { LyricLine } from '../types';
import { loadSavedProject, saveProject } from './storage';

const PROJECT_KEY = 'lyricron-v1';

function stubLocalStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));
  const storage = {
    getItem: vi.fn((key: string) => values.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => {
      values.set(key, value);
    }),
  };
  vi.stubGlobal('localStorage', storage);
  return storage;
}

describe('loadSavedProject', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns an empty project when nothing is stored', () => {
    stubLocalStorage();
    expect(loadSavedProject()).toEqual({ audioName: null, lines: [] });
  });

  it('reads the saved audio name and lines', () => {
    const lines: LyricLine[] = [{ id: 'a', text: 'Line one', time: 5 }];
    stubLocalStorage({ [PROJECT_KEY]: JSON.stringify({ audioName: 'song.mp3', lines }) });
    expect(loadSavedProject()).toEqual({ audioName: 'song.mp3', lines });
  });

  it('falls back to an empty project for malformed JSON', () => {
    stubLocalStorage({ [PROJECT_KEY]: '{not json' });
    expect(loadSavedProject()).toEqual({ audioName: null, lines: [] });
  });

  it('coerces invalid fields to safe defaults', () => {
    stubLocalStorage({
      [PROJECT_KEY]: JSON.stringify({ audioName: 42, lines: 'not an array' }),
    });
    expect(loadSavedProject()).toEqual({ audioName: null, lines: [] });
  });
});

describe('saveProject', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('serializes the project to localStorage', () => {
    const storage = stubLocalStorage();
    const project = {
      audioName: 'song.mp3',
      lines: [{ id: 'a', text: 'Line one', time: 5 }],
    };
    saveProject(project);
    expect(storage.setItem).toHaveBeenCalledWith(PROJECT_KEY, JSON.stringify(project));
  });

  it('ignores storage failures', () => {
    vi.stubGlobal('localStorage', {
      setItem: vi.fn(() => {
        throw new Error('QuotaExceededError');
      }),
    });
    expect(() => saveProject({ audioName: null, lines: [] })).not.toThrow();
  });
});
