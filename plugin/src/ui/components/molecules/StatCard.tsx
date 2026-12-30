import { cva } from 'class-variance-authority';
import type { VariantProps } from 'class-variance-authority';
import { Text } from '../atoms';

const number = cva('text-heading font-semibold tracking-tight tabular-nums', {
  variants: { tone: { info: 'text-info', success: 'text-success', warning: 'text-warning', default: 'text-default' } },
  defaultVariants: { tone: 'default' },
});

export interface StatCardProps extends VariantProps<typeof number> {
  value: number;
  label: string;
}

/** One figure of a row of figures; the row draws the seams between them. */
export function StatCard({ value, label, tone }: StatCardProps): JSX.Element {
  // Nothing left to warn about is not a warning.
  const shown = tone === 'warning' && value === 0 ? 'default' : tone;
  return (
    <div className="flex-1 flex flex-col gap-1 p-4 bg-surface">
      <span className={number({ tone: shown })}>{value}</span>
      <Text tone="subtle">{label}</Text>
    </div>
  );
}
