import { cva } from 'class-variance-authority';
import type { VariantProps } from 'class-variance-authority';
import { forwardRef } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { Spinner } from './Spinner';

/** variant=primary|secondary|ghost|danger × size=sm|md. One primary per screen: it is what the person does next. */
export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-1.5 border font-medium whitespace-nowrap transition-[background-color,border-color,color] duration-(--dur-micro) active:translate-y-px disabled:opacity-55 disabled:translate-y-0 disabled:cursor-not-allowed aria-disabled:opacity-55 aria-disabled:translate-y-0 aria-disabled:cursor-not-allowed',
  {
    variants: {
      variant: {
        primary: 'bg-brand enabled:hover:bg-brand-hover text-on-brand border-transparent',
        secondary: 'bg-surface enabled:hover:bg-header enabled:hover:border-hover text-default border-default',
        ghost: 'bg-transparent enabled:hover:bg-header text-default border-transparent',
        danger: 'bg-danger enabled:hover:bg-danger-hover text-on-brand border-transparent',
      },
      size: {
        sm: "relative h-[26px] px-2 text-caption rounded-control-sm before:absolute before:inset-x-0 before:-inset-y-1.5 before:content-['']",
        md: 'h-9 px-3 text-body rounded-control',
      },
    },
    defaultVariants: { variant: 'secondary', size: 'md' },
  },
);

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  loading?: boolean;
  /** While it is loading the button does nothing, but is not switched off: that would drop the keyboard focus. */
  keepFocus?: boolean;
  icon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant, size, loading, keepFocus = false, icon, className, children, disabled, type = 'button', onClick, ...rest },
  ref,
) {
  const paused = Boolean(loading) && keepFocus;
  return (
    <button
      ref={ref} type={type} data-ui="button" {...rest} onClick={paused ? (e) => e.preventDefault() : onClick}
      disabled={disabled || (loading && !keepFocus)} aria-disabled={paused || undefined} aria-busy={loading || undefined} className={cn(buttonVariants({ variant, size }), className)}
    >
      {loading ? <Spinner size={12} /> : icon}
      {children}
    </button>
  );
});
