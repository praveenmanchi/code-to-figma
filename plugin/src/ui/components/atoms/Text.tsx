import { cva } from 'class-variance-authority';
import type { VariantProps } from 'class-variance-authority';
import type { ElementType, ReactNode } from 'react';
import { cn } from '../../lib/cn';

/** Typography atom: one place that maps the type scale and text tones. */
export const textVariants = cva('', {
  variants: {
    variant: {
      heading: 'text-heading font-semibold tracking-(--c2f-tracking-heading) max-sm:text-stat max-sm:tracking-tight',
      section: 'text-section font-semibold tracking-tight',
      stat: 'text-stat tracking-tight',
      lead: 'text-lead',
      body: 'text-body',
      code: 'text-code font-mono',
      caption: 'text-caption',
    },
    tone: {
      default: 'text-default',
      subtle: 'text-subtle',
      muted: 'text-muted',
      info: 'text-info',
      edited: 'text-edited',
      brand: 'text-brand',
      success: 'text-success',
      warning: 'text-warning',
      danger: 'text-danger',
      inherit: '',
    },
    weight: { regular: '', medium: 'font-medium', semibold: 'font-semibold' },
    mono: { true: 'font-mono', false: '' },
    truncate: { true: 'truncate', false: '' },
  },
  defaultVariants: { variant: 'body', tone: 'default', mono: false, truncate: false },
});

export interface TextProps extends VariantProps<typeof textVariants> {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  title?: string;
  id?: string;
}

export function Text({ as: Tag = 'span', variant, tone, weight, mono, truncate, className, children, title, id }: TextProps) {
  return (
    <Tag id={id} title={title} className={cn(textVariants({ variant, tone, weight, mono, truncate }), className)}>
      {children}
    </Tag>
  );
}
