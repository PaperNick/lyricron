import { useState } from 'react';
import { Menu, MenuItem, Tooltip } from '@mui/material';
import { Icon } from '../../components/icons/Icon';
import type { LyricLine } from '../../types';
import type { LineFilter } from './useLineSelection';
import { TooltipTarget } from '../../components/TooltipTarget';
import { HeaderIconButton } from './Pane.styles';

interface Props {
  lines: LyricLine[];
  onSelect: (filter: LineFilter) => void;
}

export function SelectLinesMenu({ lines, onSelect }: Props) {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const close = () => setAnchorEl(null);
  const run = (filter: LineFilter) => {
    close();
    onSelect(filter);
  };
  const timedCount = lines.filter((line) => line.time !== null).length;
  const untimedCount = lines.length - timedCount;

  return (
    <>
      <Tooltip title="Select lines">
        <TooltipTarget>
          <HeaderIconButton
            size="small"
            className="reveal-on-hover"
            aria-label="Select lines"
            disabled={lines.length === 0}
            onClick={(event) => setAnchorEl(event.currentTarget)}
          >
            <Icon name="select" />
          </HeaderIconButton>
        </TooltipTarget>
      </Tooltip>
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={close}>
        <MenuItem onClick={() => run('all')}>Select all ({lines.length})</MenuItem>
        <MenuItem disabled={timedCount === 0} onClick={() => run('timed')}>
          Select timed ({timedCount})
        </MenuItem>
        <MenuItem disabled={untimedCount === 0} onClick={() => run('untimed')}>
          Select untimed ({untimedCount})
        </MenuItem>
      </Menu>
    </>
  );
}
