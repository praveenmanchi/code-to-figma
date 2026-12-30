import { cva } from 'class-variance-authority';
import { useRef } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { cn } from '../../lib/cn';

const segment = cva('flex-1 inline-flex items-center justify-center gap-1.5 h-8 px-3 text-body whitespace-nowrap rounded-control-sm transition-[background-color,border-color,color] duration-(--dur-micro)', {
  variants: { active: { true: 'bg-surface ring-1 ring-inset ring-(--c2f-rule-2) text-default font-medium', false: 'text-muted hover:text-default' } },
});

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  /** Small number after the label. */
  badge?: ReactNode;
}

export interface SegmentedControlProps<T extends string> {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  className?: string;
}

/** Index the radio group moves to for a key, or null when the key is not a navigation key. Wraps around. */
export function nextSegmentIndex(key: string, current: number, count: number): number | null {
  if (count === 0) return null;
  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
      return (current + 1) % count;
    case 'ArrowLeft':
    case 'ArrowUp':
      return (current - 1 + count) % count;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return null;
  }
}

/** Radio group with roving tabindex: Tab reaches the checked segment only; arrows / Home / End select and move focus. */
export function SegmentedControl<T extends string>({ options, value, onChange, label, className }: SegmentedControlProps<T>): JSX.Element {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const checked = options.findIndex((o) => o.value === value);
  const tabStop = checked === -1 ? 0 : checked;

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const next = nextSegmentIndex(e.key, index, options.length);
    if (next === null) return;
    e.preventDefault();
    refs.current[next]?.focus();
    onChange(options[next].value);
  };

  return (
    <div role="radiogroup" aria-label={label} className={cn('inline-flex bg-subtle rounded-control border border-default p-0.5 gap-0.5', className)}>
      {options.map((o, i) => (
        <button
          key={o.value}
          ref={(el) => { refs.current[i] = el; }}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          tabIndex={i === tabStop ? 0 : -1}
          onClick={() => onChange(o.value)}
          onKeyDown={(e) => onKeyDown(e, i)}
          className={segment({ active: o.value === value })}
        >
          {o.label}
          {o.badge}
        </button>
      ))}
    </div>
  );
}
