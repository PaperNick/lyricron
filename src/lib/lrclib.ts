export interface LrclibResult {
  id: number;
  trackName: string;
  artistName: string;
  albumName: string;
  duration: number;
  instrumental: boolean;
  plainLyrics: string | null;
  syncedLyrics: string | null;
}

export interface LrclibSelection {
  title: string;
  artist: string;
  synced: string | null;
  plain: string | null;
}

const SEARCH_URL = 'https://lrclib.net/api/search';

function capitalize(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

/** Derives a likely search query (artist - title) from an audio file name. */
export function filenameToQuery(fileName: string): string {
  const query = fileName
    .replace(/\.[^./\\]+$/, '')
    .replace(/_+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\d{1,3}\s*[.\-\u2013\u2014]\s*/, '')
    .trim();
  // "night-drive-demo" is a kebab-case title, not "artist - title": read the dashes as spaces and
  // capitalise the words. A spaced dash ("Artist - Song") is left alone.
  if (/\s/.test(query) || !query.includes('-')) {
    return query;
  }
  return query.split('-').filter(Boolean).map(capitalize).join(' ');
}

export async function searchLrclib(query: string, signal?: AbortSignal): Promise<LrclibResult[]> {
  const response = await fetch(`${SEARCH_URL}?q=${encodeURIComponent(query)}`, { signal });
  if (!response.ok) {
    throw new Error(`LRCLIB search failed (${response.status})`);
  }
  const data = (await response.json()) as LrclibResult[];
  return Array.isArray(data) ? data : [];
}
