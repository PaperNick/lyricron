import type { ReactNode } from 'react';
import { Header, Meta, Title } from './Pane.styles';

/** @property meta A dim note after the title, e.g. "11 lines". */
interface Props {
  title: string;
  meta?: string;
  children?: ReactNode;
}

export function PaneHeader({ title, meta, children }: Props) {
  return (
    <Header>
      <Title variant="subtitle1">{title}</Title>
      {meta && <Meta>{meta}</Meta>}
      {children}
    </Header>
  );
}
