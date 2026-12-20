import type { ComponentType, SVGProps } from 'react';

type SvgIcon = ComponentType<SVGProps<SVGSVGElement>>;

export type IconName =
  | 'add'
  | 'remove'
  | 'close'
  | 'menu'
  | 'more'
  | 'more-horizontal'
  | 'undo'
  | 'redo'
  | 'skip-back'
  | 'skip-forward'
  | 'play'
  | 'pause'
  | 'search'
  | 'clock'
  | 'check'
  | 'check-round'
  | 'copy'
  | 'trash'
  | 'clear-all'
  | 'keyboard'
  | 'save'
  | 'open-file'
  | 'edit'
  | 'subtitles'
  | 'audio'
  | 'drag-accept'
  | 'go-previous'
  | 'go-next'
  | 'go-up'
  | 'go-down'
  | 'select'
  | 'list'
  | 'dialog-warning'
  | 'dialog-error'
  | 'settings';

const ICONS = Object.fromEntries(
  Object.entries(
    import.meta.glob<SvgIcon>('./svg/*.svg', {
      eager: true,
      query: '?react',
      import: 'default',
    }),
  ).map(([path, Svg]) => [path.slice('./svg/'.length, -'.svg'.length), Svg]),
) as Record<IconName, SvgIcon>;

interface Props extends Omit<SVGProps<SVGSVGElement>, 'name' | 'ref'> {
  name: IconName;
  size?: number;
}

export function Icon({ name, size = 16, ...props }: Props) {
  const Svg = ICONS[name];
  return (
    <Svg
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      {...props}
    />
  );
}
