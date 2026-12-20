import { brandBlue } from '../../theme/colors';

/** @property color Overrides the flat brand blue, e.g. `#fff` on an accent-coloured tile. */
interface Props {
  className?: string;
  color?: string;
}

export function BrandMark({ className, color = brandBlue }: Props) {
  return (
    <svg viewBox="1 3 32 40" fill="none" className={className} aria-hidden="true">
      <path
        d="M4 24 L11 24 L15 13 L20 33 L25 19 L30 24 L30 6 L30 40"
        stroke={color}
        strokeWidth={4.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}
