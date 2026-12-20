import { useState } from 'react';
import { CircularProgress, useTheme } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import {
  BoxedList,
  RowBody,
  RowSubtitle,
  RowSuffix,
  RowTitle,
  Tag,
} from '../../components/adw.styles';
import { Icon } from '../../components/icons/Icon';
import { filenameToQuery } from '../../lib/lrclib';
import type { LrclibResult, LrclibSelection } from '../../lib/lrclib';
import { formatClock } from '../../lib/time';
import { Entry, Loading, Note, ResultRow, ResultsHeading } from './LrclibSearchView.styles';
import { useLrclibSearch } from './useLrclibSearch';

interface Props {
  onSelect: (selection: LrclibSelection) => void;
  fileName: string | null;
}

type Kind = 'synced' | 'plain' | 'other';

interface ResultKind {
  label: string;
  kind: Kind;
}

interface TagColors {
  $bg: string;
  $fg: string;
}

interface SearchResultsProps {
  hasQuery: boolean;
  loading: boolean;
  error: string | null;
  results: LrclibResult[];
  onSelect: (result: LrclibResult) => void;
}

function kindOf(result: LrclibResult): ResultKind {
  if (result.instrumental) {
    return { label: 'Instrumental', kind: 'other' };
  }
  if (result.syncedLyrics) {
    return { label: 'Synced', kind: 'synced' };
  }
  if (result.plainLyrics) {
    return { label: 'Plain', kind: 'plain' };
  }
  return { label: 'No lyrics', kind: 'other' };
}

function tagColorsFor(kind: Kind, theme: Theme): TagColors {
  if (kind === 'synced') {
    return { $bg: `${theme.palette.success.main}26`, $fg: theme.palette.success.main };
  }
  return { $bg: theme.palette.adw.fill, $fg: theme.palette.text.secondary };
}

function SearchResults({ hasQuery, loading, error, results, onSelect }: SearchResultsProps) {
  const theme = useTheme();

  if (!hasQuery) {
    return <Note>Type at least 2 characters to search.</Note>;
  }
  if (loading) {
    return (
      <Loading>
        <CircularProgress size={24} />
      </Loading>
    );
  }
  if (error) {
    return (
      <Note role="alert" style={{ color: theme.palette.error.main }}>
        {error}
      </Note>
    );
  }
  if (results.length === 0) {
    return <Note>No results.</Note>;
  }

  return (
    <BoxedList>
      {results.map((result) => {
        const { label, kind } = kindOf(result);
        return (
          <ResultRow key={result.id} type="button" onClick={() => onSelect(result)}>
            <RowBody>
              <RowTitle>{result.trackName}</RowTitle>
              <RowSubtitle>
                {[result.artistName, formatClock(result.duration)].filter(Boolean).join(' · ')}
              </RowSubtitle>
            </RowBody>
            <RowSuffix>
              <Tag {...tagColorsFor(kind, theme)}>{label}</Tag>
            </RowSuffix>
          </ResultRow>
        );
      })}
    </BoxedList>
  );
}

/**
 * The "Search LRCLIB" page of the Add lyrics dialog. It starts from the audio file's name, so
 * opening it is a one-click search, and owns its state: leaving the page unmounts it.
 */
export function LrclibSearchView({ onSelect, fileName }: Props) {
  const [query, setQuery] = useState(() => (fileName ? filenameToQuery(fileName) : ''));
  const { results, loading, error } = useLrclibSearch(query);
  const hasQuery = query.trim().length >= 2;

  const choose = (result: LrclibResult) =>
    onSelect({
      title: result.trackName,
      artist: result.artistName,
      synced: result.syncedLyrics,
      plain: result.plainLyrics,
    });

  return (
    <>
      <Entry>
        <Icon name="search" />
        <input
          autoFocus
          value={query}
          placeholder="Song title or artist…"
          aria-label="Search LRCLIB"
          onChange={(event) => setQuery(event.target.value)}
        />
      </Entry>

      <ResultsHeading>Results</ResultsHeading>
      <SearchResults
        hasQuery={hasQuery}
        loading={loading}
        error={error}
        results={results}
        onSelect={choose}
      />
    </>
  );
}
