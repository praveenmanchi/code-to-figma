import type { Meta, StoryObj } from '@storybook/react';
import { KeyButton } from '../atoms';
import { WelcomeBanner } from './WelcomeBanner';

const meta = {
  title: 'Organisms/WelcomeBanner',
  component: WelcomeBanner,
  args: {
    title: 'Match Figma to your code',
    sources: ['iOS', 'Android', 'Web'],
    actions: <><KeyButton primary>Open settings</KeyButton><KeyButton>Use sample data</KeyButton></>,
    children: 'Link one Figma component to its iOS, Android and web code.',
  },
} satisfies Meta<typeof WelcomeBanner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const OneFolder: Story = { args: { sources: ['Web'] } };
