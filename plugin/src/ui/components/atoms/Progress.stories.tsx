import type { Meta, StoryObj } from '@storybook/react';
import { Progress } from './Progress';

const meta = {
  title: 'Atoms/Progress',
  component: Progress,
  args: { value: 0.42, label: 'Scanning components', className: 'w-80' },
  argTypes: { value: { control: { type: 'range', min: 0, max: 1, step: 0.01 } } },
} satisfies Meta<typeof Progress>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Empty: Story = { args: { value: 0 } };
export const Complete: Story = { args: { value: 1 } };

export const AllVariants: Story = {
  name: 'All variants',
  render: () => (
    <div className="flex flex-col gap-3 w-80">
      {[0, 0.25, 0.5, 0.75, 1].map((v) => (
        <Progress key={v} value={v} label={`${v * 100}%`} />
      ))}
    </div>
  ),
};
