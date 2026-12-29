import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '../atoms/Button';
import { Alert } from './Alert';
import type { AlertVariant } from './Alert';

const VARIANTS: readonly AlertVariant[] = ['info', 'success', 'warning', 'error'];

const meta = {
  title: 'Molecules/Alert',
  component: Alert,
  args: { variant: 'info', title: 'Library access', children: 'Publish the library to your team so its components can be read over REST.' },
  argTypes: { variant: { control: 'select', options: VARIANTS } },
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Info: Story = {};
export const Success: Story = { args: { variant: 'success', title: '42 components found', children: 'Web · 3 folders scanned in 1.2s.' } };
export const Warning: Story = { args: { variant: 'warning', title: '3 files skipped', children: 'Files larger than 1 MB are ignored.' } };
export const ErrorState: Story = { name: "Error", args: { variant: 'error', title: 'Token rejected', children: 'Figma returned 403 Forbidden. Check the token scopes.' } };
export const WithAction: Story = { args: { variant: 'error', title: 'Scan failed', children: 'The folder could not be read.', action: <Button size="sm">Retry</Button> } };

export const AllVariants: Story = {
  name: 'All variants',
  render: () => (
    <div className="flex flex-col gap-2 w-96">
      {VARIANTS.map((v) => (
        <Alert key={v} variant={v} title={`${v} title`}>Body copy for the {v} alert.</Alert>
      ))}
      <Alert variant="info">Body only, no title.</Alert>
    </div>
  ),
};
