import { afterEach, describe, expect, it, vi } from 'vitest';
import { canStoreAudio, MAX_STORED_AUDIO_BYTES, saveStoredAudio } from './audioStorage';

function blobOfSize(size: number): Blob {
  return { size } as Blob;
}

describe('canStoreAudio', () => {
  it('allows files at the size cap', () => {
    expect(canStoreAudio(blobOfSize(MAX_STORED_AUDIO_BYTES))).toBe(true);
  });

  it('rejects files above the size cap', () => {
    expect(canStoreAudio(blobOfSize(MAX_STORED_AUDIO_BYTES + 1))).toBe(false);
  });
});

describe('saveStoredAudio', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('rejects oversized files', async () => {
    const file = { ...blobOfSize(MAX_STORED_AUDIO_BYTES + 1), name: 'huge.mp3' } as File;
    await expect(saveStoredAudio(file)).resolves.toBe('too-large');
  });

  it('skips files when the origin has insufficient storage space', async () => {
    vi.stubGlobal('navigator', {
      storage: {
        estimate: vi.fn().mockResolvedValue({ quota: 100, usage: 95 }),
      },
    });
    const file = {
      size: 1024,
      name: 'song.mp3',
      type: 'audio/mpeg',
      lastModified: 0,
    } as File;

    await expect(saveStoredAudio(file)).resolves.toBe('insufficient-space');
  });
});
