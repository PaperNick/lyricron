import { useEffect, useState } from 'react';
import { searchLrclib } from '../../lib/lrclib';
import type { LrclibResult } from '../../lib/lrclib';

const SEARCH_DEBOUNCE_MS = 350;
const SEARCH_ERROR = 'Could not reach LRCLIB. Check your connection and try again.';

export interface LrclibSearchState {
  results: LrclibResult[];
  loading: boolean;
  error: string | null;
}

interface SearchResponse {
  query: string;
  results: LrclibResult[];
  loading: boolean;
  error: string | null;
}

const EMPTY_RESPONSE: SearchResponse = {
  query: '',
  results: [],
  loading: false,
  error: null,
};

async function requestSearch(query: string, signal: AbortSignal): Promise<SearchResponse | null> {
  try {
    const results = await searchLrclib(query, signal);
    if (signal.aborted) {
      return null;
    }
    return { query, results, loading: false, error: null };
  } catch {
    if (signal.aborted) {
      return null;
    }
    return { query, results: [], loading: false, error: SEARCH_ERROR };
  }
}

export function useLrclibSearch(query: string): LrclibSearchState {
  const [response, setResponse] = useState<SearchResponse>(EMPTY_RESPONSE);
  const trimmed = query.trim();
  const activeQuery = trimmed.length >= 2 ? trimmed : null;

  useEffect(() => {
    if (activeQuery === null) {
      return;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      setResponse({ query: activeQuery, results: [], loading: true, error: null });
      void requestSearch(activeQuery, controller.signal).then((next) => {
        if (next !== null) {
          setResponse(next);
        }
      });
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [activeQuery]);

  if (activeQuery === null) {
    return EMPTY_RESPONSE;
  }
  if (response.query !== activeQuery) {
    return { results: [], loading: true, error: null };
  }
  return response;
}
