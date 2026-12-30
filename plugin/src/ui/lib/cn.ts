import { clsx } from 'clsx';
import type { ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Teach tailwind-merge the custom font-size and radius tokens so `text-body` (size) never cancels `text-muted` (colour).
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [{ text: ['caption', 'code', 'body', 'lead', 'section', 'stat', 'heading', 'display'] }],
      rounded: [{ rounded: ['checkbox', 'control-sm', 'control', 'card', 'dialog', 'pill', 'round'] }],
      leading: [{ leading: ['body'] }],
    },
  },
});

/** Joins class names and resolves Tailwind conflicts (last one wins). */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
