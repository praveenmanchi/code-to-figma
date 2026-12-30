import type { SelectHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';
import { LineIcon } from './LineIcon';

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean;
  /** Space around the field, e.g. w-full. */
  className?: string;
}

/** Native select with the kit's double caret. */
export function Select({ className, invalid = false, children, ...rest }: SelectProps): JSX.Element {
  return (
    <span className={cn('relative inline-flex min-w-0', className)}>
      <select
        {...rest}
        aria-invalid={invalid || undefined}
        className={cn(
          'w-full h-9 pl-3 pr-8 text-body truncate appearance-none rounded-control border bg-subtle text-default outline-2 -outline-offset-1 outline-transparent focus-visible:outline-focus hover:border-hover disabled:opacity-55 disabled:cursor-not-allowed',
          invalid ? 'border-danger-strong' : 'border-field',
        )}
      >
        {children}
      </select>
      <LineIcon name="caret-up-down" className="absolute right-2.5 top-2.5 text-muted pointer-events-none" />
    </span>
  );
}
