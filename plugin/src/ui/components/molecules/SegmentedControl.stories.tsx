import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { SegmentedControl } from './SegmentedControl';

const MODES = [
  { value: 'rest', label: 'REST API' },
  { value: 'library', label: 'This file' },
] as const;

type Mode = (typeof MODES)[number]['value'];

const meta = {
  title: 'Molecules/SegmentedControl',
  component: SegmentedControl<Mode>,
  args: { options: MODES, value: 'rest', label: 'Connection mode', onChange: fn() },
  argTypes: { value: { control: 'inline-radio', options: MODES.map((m) => m.value) } },
} satisfies Meta<typeof SegmentedControl<Mode>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const SecondSelected: Story = { args: { value: 'library' } };

function Interactive() {
  const [value, setValue] = useState<Mode>('rest');
  return <SegmentedControl options={MODES} value={value} onChange={setValue} label="Connection mode" />;
}

export const Controlled: Story = { render: () => <Interactive /> };
