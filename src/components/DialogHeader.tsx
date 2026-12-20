import { IconButton, Tooltip, Typography, styled } from '@mui/material';
import { Icon } from './icons/Icon';
import { sizes } from '../theme';
import { fontWeights } from '../theme/typography';

const Bar = styled('div')(({ theme }) => ({
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: sizes.headerbar,
  padding: theme.spacing(0, 1),
  flexShrink: 0,
  borderBottom: `1px solid ${theme.palette.adw.shade}`,
  touchAction: 'none',
}));

const Title = styled(Typography)({
  fontWeight: fontWeights.heading,
  textAlign: 'center',
  padding: '0 44px',
  minWidth: 0,
}) as typeof Typography;

const Back = styled(IconButton)(({ theme }) => ({
  position: 'absolute',
  left: theme.spacing(1),
  top: '50%',
  transform: 'translateY(-50%)',
}));

const Close = styled(IconButton)(({ theme }) => ({
  position: 'absolute',
  right: theme.spacing(1),
  top: '50%',
  transform: 'translateY(-50%)',
}));

/** @property onBack One level of in-overlay navigation (Add lyrics → Search LRCLIB). */
interface Props {
  id?: string;
  title: string;
  onClose?: () => void;
  onBack?: () => void;
}

export function DialogHeader({ id, title, onClose, onBack }: Props) {
  return (
    <Bar data-sheet-handle>
      {onBack && (
        <Tooltip title="Back">
          <Back onClick={onBack} aria-label="Back" size="small">
            <Icon name="go-previous" />
          </Back>
        </Tooltip>
      )}
      <Title id={id} variant="body1" component="h2" noWrap>
        {title}
      </Title>
      {onClose && (
        <Tooltip title="Close">
          <Close onClick={onClose} aria-label="Close" size="small">
            <Icon name="close" />
          </Close>
        </Tooltip>
      )}
    </Bar>
  );
}
