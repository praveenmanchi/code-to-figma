import type { Meta, StoryObj } from '@storybook/react';
import { ScanCloud } from './ScanCloud';

const meta = {
  title: 'Organisms/ScanCloud',
  component: ScanCloud,
  args: { layers: ['iOS', 'Android', 'Web'].map((name) => ({ name, found: false })) },
  decorators: [(Story) => <div data-theme="vantage"><div className="h-[340px] grid bg-canvas"><Story /></div></div>],
} satisfies Meta<typeof ScanCloud>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {};
export const Scanning: Story = { args: { progress: 0.5, layers: [{ name: 'iOS', found: true }, { name: 'Android', found: false }, { name: 'Web', found: false }] } };
