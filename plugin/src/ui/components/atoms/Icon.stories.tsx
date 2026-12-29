import type { Meta, StoryObj } from '@storybook/react';
import { Icon, ICONS } from './Icon';
import type { IconName } from './Icon';

const NAMES = Object.keys(ICONS) as IconName[];

const meta = {
  title: 'Atoms/Icon',
  component: Icon,
  args: { name: 'logo', className: 'text-section text-default' },
  argTypes: { name: { control: 'select', options: NAMES }, label: { control: 'text' } },
} satisfies Meta<typeof Icon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Labelled: Story = { args: { name: 'warning', label: 'Warning', className: 'text-section text-danger' } };

export const AllVariants: Story = {
  name: 'All variants',
  render: () => (
    <div className="grid grid-cols-5 gap-3">
      {NAMES.map((name) => (
        <div key={name} className="flex flex-col items-center gap-1 p-2 rounded-control bg-surface border border-default">
          <Icon name={name} className="text-section text-default" />
          <span className="text-caption text-muted font-mono">{name}</span>
        </div>
      ))}
    </div>
  ),
};
