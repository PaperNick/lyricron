import { useRef, useState } from 'react';
import type { EmbeddedLyricsStatus, LyricLine } from '../../types';
import { extractEmbeddedLyricLines } from '../../lib/embeddedLyrics';
import { isMp3 } from '../../lib/media';

interface EmbeddedLyricsOptions {
  onImport: (lines: LyricLine[]) => void;
}

export interface EmbeddedLyrics {
  status: EmbeddedLyricsStatus;
  scan: (file: File) => void;
  reset: () => void;
  importLines: () => void;
}

/** Reads lyrics from an MP3's ID3 tags in the background and keeps the latest scan's result. */
export function useEmbeddedLyrics({ onImport }: EmbeddedLyricsOptions): EmbeddedLyrics {
  const [lines, setLines] = useState<LyricLine[] | null>(null);
  const [status, setStatus] = useState<EmbeddedLyricsStatus>('checking');
  const scanTokenRef = useRef(0);

  const detect = async (file: File, token: number) => {
    let detected: LyricLine[] | null = null;
    try {
      detected = await extractEmbeddedLyricLines(file);
    } catch {
      // A malformed tag simply means there is nothing to offer.
    }

    if (token !== scanTokenRef.current) {
      return; // A newer file was loaded while this scan was still in flight.
    }
    setLines(detected);
    setStatus(detected ? 'available' : 'none');
  };

  const scan = (file: File) => {
    const token = ++scanTokenRef.current;
    setLines(null);
    if (!isMp3(file)) {
      setStatus('unsupported');
      return;
    }
    setStatus('checking');
    void detect(file, token);
  };

  const reset = () => {
    scanTokenRef.current += 1;
    setLines(null);
    setStatus('checking');
  };

  const importLines = () => {
    if (!lines) {
      return;
    }
    onImport(lines);
  };

  return { status, scan, reset, importLines };
}
