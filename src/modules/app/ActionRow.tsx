import type { ReactNode } from 'react';
import {
  ActionRowButton,
  RowBody,
  RowPrefix,
  RowSubtitle,
  RowSuffix,
  RowTitle,
} from '../../components/adw.styles';
import { Icon } from '../../components/icons/Icon';

interface Props {
  icon: ReactNode;
  title: string;
  description: string;
  onClick: () => void;
  highlighted?: boolean;
}

export function ActionRow({ icon, title, description, onClick, highlighted }: Props) {
  return (
    <ActionRowButton
      role="button"
      tabIndex={0}
      $accent={highlighted}
      onClick={onClick}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onClick();
        }
      }}
    >
      <RowPrefix>{icon}</RowPrefix>
      <RowBody>
        <RowTitle>{title}</RowTitle>
        <RowSubtitle>{description}</RowSubtitle>
      </RowBody>
      <RowSuffix>
        <Icon name="go-next" />
      </RowSuffix>
    </ActionRowButton>
  );
}
