import { cva } from 'class-variance-authority';
import type { VariantProps } from 'class-variance-authority';
import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

/** Panel: raised ground, hairline edge, no shadow. */
export const surfaceVariants = cva('bg-surface border rounded-card', {
  variants: {
    padding: { none: '', sm: 'p-3', md: 'p-4' },
    border: { solid: 'border-default', dashed: 'border-dashed border-strong', none: 'border-transparent' },
  },
  defaultVariants: { padding: 'md', border: 'solid' },
});

export interface SurfaceProps extends HTMLAttributes<HTMLElement>, VariantProps<typeof surfaceVariants> {
  as?: 'section' | 'div' | 'article';
}

export function Surface({ as: Tag = 'section', padding, border, className, ...rest }: SurfaceProps) {
  return <Tag data-ui="panel" {...rest} className={cn(surfaceVariants({ padding, border }), className)} />;
}
