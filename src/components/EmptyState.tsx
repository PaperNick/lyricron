import type { ReactNode } from 'react';
import { Button } from '@mui/material';
import { Icon } from './icons/Icon';
import type { IconName } from './icons/Icon';
import { Action, Description, Frame, IconTile, Root, Title } from './EmptyState.styles';

interface EmptyStateAction {
  label: string;
  onClick: () => void;
}

interface Props {
  icon: IconName;
  title: string;
  description: ReactNode;
  action?: EmptyStateAction;
}

export function EmptyState({ icon, title, description, action }: Props) {
  return (
    <Root data-testid="empty-state">
      <Frame>
        <IconTile>
          <Icon name={icon} size={28} />
        </IconTile>
        <Title>{title}</Title>
        <Description>{description}</Description>
        {action && (
          <Action>
            <Button variant="contained" size="large" onClick={action.onClick}>
              {action.label}
            </Button>
          </Action>
        )}
      </Frame>
    </Root>
  );
}
