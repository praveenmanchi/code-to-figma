import { cn } from '../../lib/cn';

export interface ProgressProps {
  /** 0–1. Values outside the range are clamped. */
  value: number;
  label: string;
  className?: string;
}

export function Progress({ value, label, className }: ProgressProps) {
  const pct = Math.round(Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0)) * 100);
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className={cn('h-1 rounded-round bg-track overflow-hidden', className)}>
      <div className="h-full rounded-round bg-reading" style={{ width: `${pct}%` }} />
    </div>
  );
}
