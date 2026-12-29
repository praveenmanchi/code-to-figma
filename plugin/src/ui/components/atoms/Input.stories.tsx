import type { Meta, StoryObj } from '@storybook/react';
import { Input } from './Input';

const meta = {
  title: 'Atoms/Input',
  component: Input,
  args: { placeholder: 'figd_…', invalid: false, mono: false, disabled: false, 'aria-label': 'Personal access token' },
  argTypes: { invalid: { control: 'boolean' }, mono: { control: 'boolean' }, disabled: { control: 'boolean' } },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Filled: Story = { args: { defaultValue: 'https://www.figma.com/design/abc123/Core-Library' } };
export const Invalid: Story = { args: { invalid: true, defaultValue: 'not-a-figma-url' } };
export const Mono: Story = { args: { mono: true, defaultValue: 'src/components/Button' } };
export const Disabled: Story = { args: { disabled: true, defaultValue: 'Read only' } };

export const AllVariants: Story = {
  name: 'All variants',
  render: () => (
    <div className="flex flex-col gap-2 w-80">
      <Input aria-label="Default" placeholder="Placeholder" />
      <Input aria-label="Filled" defaultValue="Core Library" />
      <Input aria-label="Mono" mono defaultValue="src/components/Button" />
      <Input aria-label="Invalid" invalid defaultValue="not-a-figma-url" />
      <Input aria-label="Invalid mono" invalid mono defaultValue="figd_bad" />
      <Input aria-label="Disabled" disabled defaultValue="Disabled" />
    </div>
  ),
};
