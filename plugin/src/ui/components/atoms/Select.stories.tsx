import type { Meta, StoryObj } from '@storybook/react';
import { Select } from './Select';

const PLATFORMS = [
  { value: 'web', label: 'Web (React)' },
  { value: 'ios', label: 'iOS (SwiftUI)' },
  { value: 'android', label: 'Android (Compose)' },
];

const meta = {
  title: 'Atoms/Select',
  component: Select,
  args: { 'aria-label': 'Platform', defaultValue: 'web', disabled: false },
  argTypes: { disabled: { control: 'boolean' } },
  render: (args) => (
    <Select {...args}>
      {PLATFORMS.map((p) => (
        <option key={p.value} value={p.value}>{p.label}</option>
      ))}
    </Select>
  ),
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Disabled: Story = { args: { disabled: true } };

export const AllVariants: Story = {
  name: 'All variants',
  render: () => (
    <div className="flex gap-2">
      {[false, true].map((disabled) => (
        <Select key={String(disabled)} aria-label={disabled ? 'Disabled' : 'Enabled'} disabled={disabled} defaultValue="ios">
          {PLATFORMS.map((p) => (
            <option key={p.value} value={p.value}>{p.label}</option>
          ))}
        </Select>
      ))}
    </div>
  ),
};
