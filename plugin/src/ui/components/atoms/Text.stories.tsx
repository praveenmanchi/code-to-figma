import type { Meta, StoryObj } from '@storybook/react';
import { Text } from './Text';

const VARIANTS = ['heading', 'section', 'lead', 'body', 'code', 'caption'] as const;
const TONES = ['default', 'subtle', 'muted', 'info', 'brand', 'success', 'warning', 'danger'] as const;

const meta = {
  title: 'Atoms/Text',
  component: Text,
  args: { children: 'Pick component folders', variant: 'body', tone: 'default', mono: false, truncate: false },
  argTypes: {
    variant: { control: 'select', options: VARIANTS },
    tone: { control: 'select', options: [...TONES, 'inherit'] },
    weight: { control: 'inline-radio', options: ['regular', 'medium', 'semibold'] },
    mono: { control: 'boolean' },
    truncate: { control: 'boolean' },
  },
} satisfies Meta<typeof Text>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Heading: Story = { args: { as: 'h1', variant: 'heading', children: 'Code sources' } };
export const Mono: Story = { args: { mono: true, children: 'src/components/Button/Button.tsx' } };

export const AllVariants: Story = {
  name: 'All variants',
  render: () => (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        {VARIANTS.map((v) => (
          <Text key={v} variant={v}>{`${v} — Compare code components with Figma`}</Text>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        {TONES.map((t) => (
          <Text key={t} tone={t} weight="medium">{t}</Text>
        ))}
      </div>
    </div>
  ),
};
