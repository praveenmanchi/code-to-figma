import { cva } from 'class-variance-authority';
import type { VariantProps } from 'class-variance-authority';
import { Surface, Text } from '../atoms';

const number = cva('text-heading font-semibold', {
  variants: { tone: { info: 'text-info', success: 'text-success', warning: 'text-warning', default: 'text-default' } },
  defaultVariants: { tone: 'default' },
});

export interface StatCardProps extends VariantProps<typeof number> {
  value: number;
  label: string;
}

export function StatCard({ value, label, tone }: StatCardProps): JSX.Element {
  return (
    <Surface as="div" className="flex-1 flex flex-col gap-1">
      <span className={number({ tone })}>{value}</span>
      <Text tone="subtle">{label}</Text>
    </Surface>
  );
}
