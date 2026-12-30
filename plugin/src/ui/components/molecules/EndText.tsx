import { cn } from '../../lib/cn';

/** First letters that always stay in view. */
const KEPT = 3;

export interface EndTextProps {
  text: string;
  className?: string;
}

/**
 * One line that is shortened after its first letters ("the…emphasis/412"): it starts where a name that fits starts, and as
 * much of the end as possible stays in view, because the end tells long variable names apart. For file names there is MiddleText.
 */
export function EndText({ text, className }: EndTextProps): JSX.Element {
  return (
    <span title={text} className={cn('relative min-w-0 flex whitespace-pre', className)}>
      {/* Screen readers get the name in one piece. */}
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="shrink-0">{text.slice(0, KEPT)}</span>
      {/* This box runs right to left only to put the ellipsis in front; the text itself runs left to right. */}
      <span aria-hidden="true" className="min-w-0 truncate text-left [direction:rtl]"><bdi dir="ltr">{text.slice(KEPT)}</bdi></span>
    </span>
  );
}
