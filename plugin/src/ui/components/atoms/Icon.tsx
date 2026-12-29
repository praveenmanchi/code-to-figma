import { cn } from '../../lib/cn';

/** Small glyph set used across the UI. Decorative unless a label is given. */
export const ICONS = {
  logo: '✦',
  check: '✓',
  close: '✕',
  info: 'ℹ',
  warning: '!',
  folder: '▤',
  upload: '⇪',
  empty: '◇',
  clock: '◷',
} as const;

export type IconName = keyof typeof ICONS;

/** Line height of the glyph box: `none` hugs the glyph, `body` aligns it with a body text row. */
export type IconLeading = 'none' | 'body';

export interface IconProps {
  name: IconName;
  label?: string;
  leading?: IconLeading;
  className?: string;
}

const LEADING: Record<IconLeading, string> = { none: 'leading-none', body: 'leading-body' };

export function Icon({ name, label, leading = 'none', className }: IconProps): JSX.Element {
  // Leading goes last: a font-size utility in className would otherwise reset it (tailwind-merge drops earlier leading-*).
  return (
    <span role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={cn('inline-block', className, LEADING[leading])}>
      {ICONS[name]}
    </span>
  );
}
