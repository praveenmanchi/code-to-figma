import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { OptionPicker } from './OptionPicker';

const meta = {
  title: 'Organisms/OptionPicker',
  component: OptionPicker,
  args: {
    label: 'Web component for Button',
    placeholder: 'Choose component…',
    options: () => [
      { id: 'a', label: 'Button', detail: 'src/ui/Button.tsx:12' },
      { id: 'b', label: 'Button', detail: 'src/promo/Button.tsx:4', note: 'In Promo' },
      { id: 'c', label: 'PrimaryButton', detail: 'src/ui/Button.tsx:40' },
    ],
    onPick: fn(),
    emptyText: 'This folder has no components.',
  },
  decorators: [(Story) => <div className="w-56"><Story /></div>],
} satisfies Meta<typeof OptionPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const Chosen: Story = { args: { value: { id: 'a', label: 'Button.tsx', mono: true, title: 'ui/Button.tsx:12' }, onClear: fn() } };
export const Invalid: Story = { args: { invalid: true } };
export const Link: Story = { args: { look: 'link', placeholder: '+ Add another' } };
