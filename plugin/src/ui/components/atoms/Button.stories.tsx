import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { Button } from './Button';
import { Icon } from './Icon';

const VARIANTS = ['primary', 'secondary', 'ghost', 'danger'] as const;
const SIZES = ['sm', 'md'] as const;

const meta = {
  title: 'Atoms/Button',
  component: Button,
  args: { children: 'Scan folders', variant: 'secondary', size: 'md', loading: false, disabled: false, onClick: fn() },
  argTypes: {
    variant: { control: 'select', options: VARIANTS },
    size: { control: 'inline-radio', options: SIZES },
    loading: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = { args: { variant: 'primary', children: 'Next: Figma libraries' } };
export const Secondary: Story = {};
export const Ghost: Story = { args: { variant: 'ghost', children: 'Clear' } };
export const Danger: Story = { args: { variant: 'danger', children: 'Remove library' } };
export const Loading: Story = { args: { variant: 'primary', loading: true, children: 'Scanning…' } };
export const WithIcon: Story = { args: { icon: <Icon name="folder" />, children: 'Add folder' } };

export const AllVariants: Story = {
  name: 'All variants',
  render: () => (
    <div className="flex flex-col gap-3">
      {SIZES.map((size) => (
        <div key={size} className="flex flex-wrap items-center gap-2">
          {VARIANTS.map((variant) => (
            <Button key={variant} variant={variant} size={size}>{`${variant} ${size}`}</Button>
          ))}
          <Button size={size} variant="primary" loading>Loading</Button>
          <Button size={size} disabled>Disabled</Button>
        </div>
      ))}
    </div>
  ),
};
