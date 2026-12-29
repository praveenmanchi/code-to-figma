import type { Meta, StoryObj } from '@storybook/react';
import { Badge } from './Badge';
import type { BadgeTone } from './Badge';

const TONES: readonly BadgeTone[] = ['neutral', 'blue', 'green', 'amber', 'red', 'purple'];

const meta = {
  title: 'Atoms/Badge',
  component: Badge,
  args: { children: 'Button.tsx', tone: 'neutral', mono: false },
  argTypes: {
    tone: { control: 'select', options: TONES },
    mono: { control: 'boolean' },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Mono: Story = { args: { tone: 'green', mono: true, children: 'PrimaryButton.swift' } };

export const AllVariants: Story = {
  name: 'All variants',
  render: () => (
    <div className="flex flex-col gap-2">
      {[false, true].map((mono) => (
        <div key={String(mono)} className="flex flex-wrap gap-2">
          {TONES.map((tone) => (
            <Badge key={tone} tone={tone} mono={mono}>{mono ? `${tone}.tsx` : tone}</Badge>
          ))}
        </div>
      ))}
    </div>
  ),
};
