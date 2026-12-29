import type { Meta, StoryObj } from '@storybook/react';
import { Surface } from './Surface';

const PADDINGS = ['none', 'sm', 'md'] as const;
const BORDERS = ['solid', 'dashed', 'none'] as const;

const meta = {
  title: 'Atoms/Surface',
  component: Surface,
  args: { padding: 'md', border: 'solid', children: <span className="text-body">3 component folders selected</span> },
  argTypes: {
    padding: { control: 'inline-radio', options: PADDINGS },
    border: { control: 'inline-radio', options: BORDERS },
    as: { control: 'inline-radio', options: ['section', 'div', 'article'] },
  },
} satisfies Meta<typeof Surface>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const DropZone: Story = { args: { border: 'dashed', children: <span className="text-body text-muted">Drop a .zip of your components here</span> } };

export const AllVariants: Story = {
  name: 'All variants',
  render: () => (
    <div className="grid grid-cols-3 gap-3">
      {BORDERS.flatMap((border) =>
        PADDINGS.map((padding) => (
          <Surface key={`${border}-${padding}`} as="div" border={border} padding={padding}>
            <span className="text-caption text-muted font-mono">{`${border} / ${padding}`}</span>
          </Surface>
        )),
      )}
    </div>
  ),
};
