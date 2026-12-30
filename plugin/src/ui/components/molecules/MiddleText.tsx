import { cn } from '../../lib/cn';

/** Letters kept before the extension, or at the end of a name without one. */
const KEPT = 2;

/** "AcmeButt" and "on.swift": the second part is never shortened. */
export function splitName(text: string): { readonly start: string; readonly end: string } {
  const dot = text.lastIndexOf('.');
  const at = Math.max(0, (dot === -1 ? text.length : dot) - KEPT);
  // A very short name keeps at least its first letter outside the fixed part.
  const cut = at === 0 && dot > 0 ? 1 : at;
  return { start: text.slice(0, cut), end: text.slice(cut) };
}

export interface MiddleTextProps {
  /** A file name. */
  text: string;
  className?: string;
}

/**
 * One line that is shortened in the middle ("AcmeB…on.swift"): the start tells the files of a folder apart, the end says what
 * kind of file it is. The page keeps the whole name; the control around it carries the tooltip.
 */
export function MiddleText({ text, className }: MiddleTextProps): JSX.Element {
  const { start, end } = splitName(text);
  return (
    <span className={cn('min-w-0 flex whitespace-pre', className)}>
      <span className="min-w-0 truncate">{start}</span>
      <span className="shrink-0">{end}</span>
    </span>
  );
}
