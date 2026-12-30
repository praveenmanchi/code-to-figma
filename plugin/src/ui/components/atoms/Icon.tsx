import { cn } from '../../lib/cn';

/** Small drawn icon set for messages. Decorative unless a label is given. 16×16 view box, drawn as strokes. */
export const ICONS = {
  logo: 'M2.5 5.5l3-3h8v8l-3 3h-8zM6 8h4',
  check: 'M3 8.5l3.2 3.2L13 5',
  close: 'M4 4l8 8M12 4l-8 8',
  info: 'M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12zM8 7.5V11M8 5v.01',
  warning: 'M8 2.2l6.2 11.3H1.8zM8 6.5v3.2M8 11.6v.01',
  folder: 'M2 4h4l1.5 1.5H14V13H2z',
  upload: 'M8 10.5v-8M4.8 5.5L8 2.3l3.2 3.2M2.5 13.5h11',
  empty: 'M8 2.5L13.5 8 8 13.5 2.5 8z',
  clock: 'M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12zM8 4.8V8l2.4 1.6',
} as const;

export type IconName = keyof typeof ICONS;

/** Line height of the icon box: `none` hugs the icon, `body` aligns it with a body text row. */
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
    <span role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={cn('inline-block shrink-0', className, LEADING[leading])}>
      <svg data-icon={name} viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="inline-block align-middle">
        <path d={ICONS[name]} />
      </svg>
    </span>
  );
}
