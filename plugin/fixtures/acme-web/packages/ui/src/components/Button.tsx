import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../lib/cn';

const button = cva('inline-flex items-center justify-center font-semibold', {
  variants: {
    variant: { primary: 'bg-brand-primary text-white', secondary: 'bg-surface text-fg border border-line', tertiary: 'text-brand-primary' },
    size: { sm: 'h-9 px-3 rounded-md', md: 'h-11 px-4 rounded-lg', lg: 'h-12 px-5 rounded-lg' },
  },
  defaultVariants: { variant: 'primary', size: 'md' },
});

export function Button({ className, variant, size, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof button>) {
  return <button className={cn(button({ variant, size }), className)} {...props} />;
}
