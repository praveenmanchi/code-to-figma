import type { Meta, StoryObj } from '@storybook/react';
import { Spinner } from './Spinner';

const meta = {
  title: 'Atoms/Spinner',
  component: Spinner,
  args: { size: 14, className: 'text-brand' },
  argTypes: { size: { control: { type: 'number', min: 8, max: 48 } }, label: { control: 'text' } },
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Labelled: Story = { args: { size: 24, label: 'Loading libraries' } };

export const AllVariants: Story = {
  name: 'All variants',
  render: () => (
    <div className="flex items-center gap-4">
      {[12, 14, 20, 28].map((size) => (
        <Spinner key={size} size={size} className="text-muted" />
      ))}
      <Spinner size={20} className="text-brand" />
      <Spinner size={20} className="text-danger" />
    </div>
  ),
};
