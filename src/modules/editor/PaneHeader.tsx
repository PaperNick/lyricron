import type { ReactNode } from 'react';
import { Tooltip } from '@mui/material';
import { TooltipTarget } from '../../components/TooltipTarget';
import { useCopiedFeedback } from '../../hooks/useCopiedFeedback';
import { CopiedIcon, CopyIcon, Header, HeaderIconButton, Title } from './Pane.styles';

interface Props {
  title: string;
  copyLabel: string;
  copyTooltip: string;
  copyDisabled: boolean;
  onCopy: () => Promise<boolean>;
  inset?: number;
  children?: ReactNode;
}

export function PaneHeader({
  title,
  copyLabel,
  copyTooltip,
  copyDisabled,
  onCopy,
  inset,
  children,
}: Props) {
  const { copied, markCopied } = useCopiedFeedback();

  const handleCopy = async () => {
    const succeeded = await onCopy();
    if (!succeeded) {
      return;
    }
    markCopied();
  };

  return (
    <Header $inset={inset}>
      <Title variant="subtitle1">{title}</Title>
      <Tooltip title={copied ? 'Copied' : copyTooltip}>
        <TooltipTarget>
          <HeaderIconButton
            size="small"
            onClick={handleCopy}
            disabled={copyDisabled}
            aria-label={copyLabel}
          >
            {copied ? <CopiedIcon /> : <CopyIcon />}
          </HeaderIconButton>
        </TooltipTarget>
      </Tooltip>
      {children}
    </Header>
  );
}
