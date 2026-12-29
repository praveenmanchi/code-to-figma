import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { Checkbox } from './Checkbox';

const meta = {
  title: 'Atoms/Checkbox',
  component: Checkbox,
  args: { checked: false, label: 'Include Button', disabled: false, onChange: fn() },
  argTypes: { checked: { control: 'select', options: [false, true, 'mixed'] }, disabled: { control: 'boolean' } },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Unchecked: Story = {};
export const Checked: Story = { args: { checked: true } };
export const Mixed: Story = { args: { checked: 'mixed', label: 'Select all' } };
export const Disabled: Story = { args: { disabled: true, checked: true } };

function Interactive() {
  const [checked, setChecked] = useState(false);
  return (
    <label className="flex items-center gap-2 text-body text-subtle">
      <Checkbox label="Include plan probe" checked={checked} onChange={setChecked} />
      Include plan probe
    </label>
  );
}

export const WithLabel: Story = { render: () => <Interactive /> };

export const AllVariants: Story = {
  name: 'All variants',
  render: () => (
    <div className="flex items-center gap-3">
      <Checkbox label="Unchecked" checked={false} onChange={() => undefined} />
      <Checkbox label="Checked" checked onChange={() => undefined} />
      <Checkbox label="Mixed" checked="mixed" onChange={() => undefined} />
      <Checkbox label="Disabled unchecked" checked={false} disabled onChange={() => undefined} />
      <Checkbox label="Disabled checked" checked disabled onChange={() => undefined} />
    </div>
  ),
};
