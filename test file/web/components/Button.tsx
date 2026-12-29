import { cva, type VariantProps } from 'class-variance-authority';
import type { ButtonHTMLAttributes } from 'react';

const button = cva('inline-flex items-center justify-center h-10 px-4 rounded-[8px] text-sm font-semibold', {
  variants: {
    variant: {
      primary: 'bg-primary active:bg-primary-pressed text-white',
      secondary: 'bg-fill text-ink',
    },
  },
  defaultVariants: { variant: 'primary' },
});

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof button>;

export function Button({ variant, ...props }: ButtonProps) {
  return <button className={button({ variant })} {...props} />;
}
