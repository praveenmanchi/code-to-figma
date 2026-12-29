import { describe, expect, it } from 'vitest';
import { discoverWebComponents, discoverWebComponentsDetailed } from './web';

const BUTTON = `import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md text-sm font-medium",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        outline: "border border-input bg-background",
        "ghost-subtle": "hover:bg-accent",
      },
      size: { sm: "h-9 px-3", lg: "h-11 px-8", 2: "p-2" },
      disabled: { true: "opacity-50" },
    },
    defaultVariants: { variant: "default", size: "sm" },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
`;

const CARD = `import { clsx } from 'clsx';
import { memo } from 'react';

export function Card({ children, elevated }: { children: React.ReactNode; elevated?: boolean }) {
  return (
    <div
      className={clsx('rounded-xl bg-surface p-6', elevated && 'shadow-lg', { 'border-2 border-brand': elevated })}
      style={{ color: 'var(--card-fg)' }}
    >
      {children}
    </div>
  );
}

export const CardHeader = ({ title }: { title: string }) => (
  <h3 className={\`text-lg font-semibold \${title ? 'text-fg' : ''}\`}>{title}</h3>
);

export const CardFooter = memo(function CardFooter() {
  return <footer class="pt-4 border-t" />;
});

const badge = tv({ base: 'rounded-full px-2', variants: { tone: { info: 'bg-info', danger: 'bg-danger' } } });

export default function Badge() {
  return <span className={badge({ tone: 'info' })} />;
}

function InternalHelper() {
  return <i />;
}

export const useCard = () => null;
export const CARD_SIZES = { sm: 1 };
export const ANIMATION = () => null;
`;

describe('discoverWebComponents', () => {
  it('finds forwardRef components exported via specifiers with cva variants and token classes', () => {
    const result = discoverWebComponents({ path: 'src/components/ui/button.tsx', content: BUTTON });
    expect(result).toHaveLength(1);
    const button = result[0];
    expect(button).toMatchObject({ name: 'Button', key: 'button', platform: 'web', stack: 'react', line: 28 });
    expect(button.variantHints).toEqual([
      'variant=default',
      'variant=outline',
      'variant=ghost-subtle',
      'size=sm',
      'size=lg',
      'size=2',
      'disabled=true',
    ]);
    expect(button.tokenRefs).toEqual([
      'rounded-md',
      'text-sm',
      'font-medium',
      'bg-primary',
      'text-primary-foreground',
      'border',
      'border-input',
      'bg-background',
      'bg-accent',
      'h-9',
      'px-3',
      'h-11',
      'px-8',
      'p-2',
      'opacity-50',
    ]);
  });

  it('finds function, arrow, memo and default-export components with className sources', () => {
    const result = discoverWebComponents({ path: 'src/components/Card.tsx', content: CARD });
    expect(result.map((c) => [c.name, c.line])).toEqual([
      ['Card', 4],
      ['CardHeader', 15],
      ['CardFooter', 19],
      ['Badge', 25],
    ]);
    expect(result[0].tokenRefs).toEqual([
      'rounded-xl',
      'bg-surface',
      'p-6',
      'shadow-lg',
      'border-2',
      'border-brand',
      'var(--card-fg)',
    ]);
    expect(result[1].tokenRefs).toEqual(['text-lg', 'font-semibold', 'text-fg']);
    expect(result[2].tokenRefs).toEqual(['pt-4', 'border-t']);
    expect(result[3].variantHints).toEqual(['tone=info', 'tone=danger']);
    expect(result[3].tokenRefs).toEqual(['rounded-full', 'px-2', 'bg-info', 'bg-danger']);
  });

  it('handles anonymous default exports, export default identifiers and wrapped defaults', () => {
    const anon = discoverWebComponents({
      path: 'src/Avatar.jsx',
      content: 'export default function ({ src }) { return <img className="rounded-full size-8" src={src} /> }',
    });
    expect(anon.map((c) => c.name)).toEqual(['Avatar']);
    const anonLower = discoverWebComponents({ path: 'src/index.jsx', content: 'export default () => <div />' });
    expect(anonLower).toEqual([]);
    const wrapped = discoverWebComponents({
      path: 'src/Tag.tsx',
      content: 'const Tag = () => <span className="text-xs" />;\nconst Chip = () => <b />;\nexport default memo(Tag);\nexport { Chip as default2 };',
    });
    expect(wrapped.map((c) => c.name)).toEqual(['Tag', 'Chip']);
    const ident = discoverWebComponents({ path: 'src/Tip.tsx', content: 'function Tip() { return <p /> }\nexport default Tip;' });
    expect(ident.map((c) => c.name)).toEqual(['Tip']);
  });

  it('requires JSX for .ts/.js files', () => {
    const withJsx = discoverWebComponents({
      path: 'src/Icon.js',
      content: 'export const Icon = () => <svg className="fill-current" />;\nexport function Helper() { return 1; }',
    });
    expect(withJsx.map((c) => c.name)).toEqual(['Icon']);
    const noJsx = discoverWebComponents({ path: 'src/store.ts', content: 'export function Store() { return 1 }' });
    expect(noJsx).toEqual([]);
  });

  it('returns [] and an issue on unparseable input, never throwing', () => {
    expect(discoverWebComponents({ path: 'src/Bad.tsx', content: 'export const = <<<' })).toEqual([]);
    const detailed = discoverWebComponentsDetailed({ path: 'src/Bad.tsx', content: 'export const = <<<' });
    expect(detailed.components).toEqual([]);
    expect(detailed.issue).toMatchObject({ file: 'src/Bad.tsx', severity: 'warning' });
    expect(detailed.issue?.line).toBeGreaterThan(0);
    expect(discoverWebComponents({ path: 'src/Empty.tsx', content: '' })).toEqual([]);
  });

  it('recovers from minor syntax errors', () => {
    const result = discoverWebComponentsDetailed({
      path: 'src/Dup.tsx',
      content: 'const a = 1; const a = 2;\nexport const Pill = () => <span className="rounded-full" />;',
    });
    expect(result.components.map((c) => c.name)).toEqual(['Pill']);
  });
});
