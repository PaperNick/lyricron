import { useCallback, useState } from 'react';

interface AddLyricsPromptOptions {
  fileName: string | null;
  restoring: boolean;
  hasContent: boolean;
}

interface AddLyricsPromptState {
  open: boolean;
  show: () => void;
  hide: () => void;
}

interface InternalState {
  open: boolean;
  promptedFile: string | null;
}

/**
 * Opens Add lyrics once each time an audio file is loaded into an empty project.
 * Uses React's "adjust state when a value changes" pattern during render instead of
 * syncing through an effect, so dismissing the dialog never makes it pop back up.
 */
export function useAddLyricsPrompt({
  fileName,
  restoring,
  hasContent,
}: AddLyricsPromptOptions): AddLyricsPromptState {
  const [state, setState] = useState<InternalState>({ open: false, promptedFile: null });

  if (!restoring && fileName !== state.promptedFile) {
    setState({
      promptedFile: fileName,
      open: state.open || (fileName !== null && !hasContent),
    });
  }

  const show = useCallback(() => {
    setState((current) => ({ ...current, open: true }));
  }, []);
  const hide = useCallback(() => {
    setState((current) => ({ ...current, open: false }));
  }, []);

  return { open: state.open, show, hide };
}
