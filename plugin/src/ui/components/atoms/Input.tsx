import { cva } from 'class-variance-authority';
import { forwardRef } from 'react';
import type { InputHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

export const inputVariants = cva(
  'h-9 px-3 text-body rounded-control border bg-surface text-default outline-none transition-colors placeholder:text-placeholder hover:border-hover focus:border-focus disabled:bg-subtle disabled:cursor-not-allowed',
  {
    variants: {
      invalid: { true: 'border-danger-strong hover:border-danger-strong', false: 'border-default' },
      mono: { true: 'font-mono text-code', false: '' },
    },
    defaultVariants: { invalid: false, mono: false },
  },
);

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
  mono?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ invalid, mono, className, ...rest }, ref) {
  return <input ref={ref} {...rest} aria-invalid={invalid || undefined} className={cn(inputVariants({ invalid, mono }), className)} />;
});
