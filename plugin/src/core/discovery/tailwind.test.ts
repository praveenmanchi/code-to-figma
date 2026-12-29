import { describe, expect, it } from 'vitest';
import { extractCssVars, extractTokenClasses } from './tailwind';

describe('extractTokenClasses', () => {
  it('keeps theme-token utilities and strips variants, important and negatives', () => {
    const input = [
      'inline-flex items-center justify-center rounded-lg bg-brand-primary px-4 py-2 text-sm font-medium text-white',
      'hover:bg-brand-primary/90 focus-visible:ring-2 md:h-10 dark:!text-zinc-50 -mt-1 shadow',
      'data-[state=open]:bg-accent [&>svg]:size-4 border rounded-t-md',
    ];
    expect(extractTokenClasses(input)).toEqual([
      'rounded-lg',
      'bg-brand-primary',
      'px-4',
      'py-2',
      'text-sm',
      'font-medium',
      'text-white',
      'ring-2',
      'h-10',
      'text-zinc-50',
      'mt-1',
      'shadow',
      'bg-accent',
      'size-4',
      'border',
      'rounded-t-md',
    ]);
  });

  it('drops arbitrary values, layout keywords and fractions', () => {
    const input = [
      'bg-[#fff] p-[13px] text-[length:var(--x)] text-center text-ellipsis bg-cover bg-gradient-to-r bg-clip-text',
      'h-full w-screen h-auto w-1/2 mx-auto border-dashed outline-none shadow-none flex grid gap-x-2',
    ];
    expect(extractTokenClasses(input)).toEqual(['gap-x-2']);
  });

  it('handles empty input', () => {
    expect(extractTokenClasses([])).toEqual([]);
    expect(extractTokenClasses(['   '])).toEqual([]);
  });
});

describe('extractCssVars', () => {
  it('finds var() references and Tailwind v4 shorthand', () => {
    expect(extractCssVars(['color: var(--brand-primary)', 'bg-[var(--surface)] text-(--fg)', 'var( --brand-primary )'])).toEqual([
      'var(--brand-primary)',
      'var(--surface)',
      'var(--fg)',
    ]);
  });
});
