import { cva } from 'class-variance-authority';
import type { VariantProps } from 'class-variance-authority';
import { forwardRef } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { Spinner } from './Spinner';

/** Variants mirror the Figma UI kit Button: variant=primary|secondary|ghost|danger × size=sm|md. */
export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-1.5 border font-medium whitespace-nowrap transition-colors disabled:opacity-40 disabled:cursor-not-allowed',
  {
    variants: {
      variant: {
        primary: 'bg-brand hover:bg-brand-hover text-on-brand border-transparent',
        secondary: 'bg-surface hover:bg-header text-default border-default',
        ghost: 'bg-transparent hover:bg-subtle text-default border-transparent',
        danger: 'bg-danger hover:bg-danger-hover text-on-brand border-transparent',
      },
      size: {
        sm: 'h-[26px] px-2 text-caption rounded-control-sm',
        md: 'h-9 px-3 text-body rounded-control',
      },
    },
    defaultVariants: { variant: 'secondary', size: 'md' },
  },
);

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  loading?: boolean;
  icon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant, size, loading, icon, className, children, disabled, type = 'button', ...rest },
  ref,
) {
  return (
    <button ref={ref} type={type} {...rest} disabled={disabled || loading} aria-busy={loading || undefined} className={cn(buttonVariants({ variant, size }), className)}>
      {loading ? <Spinner size={12} /> : icon}
      {children}
    </button>
  );
});
