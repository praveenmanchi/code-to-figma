import { useRef } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import type { PickerVariable } from '../../workflow/types';
import { VariablePicker } from './VariablePicker';
import type { VariablePickerProps } from './VariablePicker';

const item = (name: string, text: string, exact = false): PickerVariable => ({ id: name, name, collection: 'Primitives', text, swatch: text, exact });
const short = [item('blue/550', '#1A73E8', true), item('blue/500', '#0066FF'), item('green/600', '#16803C')];
const long = Array.from({ length: 1500 }, (_, i) => item(`theme/component/surface/interactive/emphasis/${i}`, '#1A73E8'));

function Opened(props: VariablePickerProps) {
  const anchor = useRef<HTMLButtonElement>(null);
  return <><button ref={anchor} type="button" className="h-9 px-3 rounded-control border border-default text-default">Background</button><VariablePicker {...props} anchor={anchor} /></>;
}

const meta = {
  title: 'Organisms/VariablePicker',
  component: VariablePicker,
  render: (args) => <Opened {...args} />,
  args: {
    title: 'Background, Android',
    anchor: { current: null },
    noun: 'colors',
    fileName: 'Acme DS',
    list: { closest: short.slice(0, 2), all: short },
    currentId: 'blue/500',
    codeText: '#1A73E8',
    customText: '#1A73E8',
    onPick: fn(),
    onCustom: () => false,
    onSettings: fn(),
    onClose: fn(),
  },
} satisfies Meta<typeof VariablePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Changed: Story = { args: { currentId: 'blue/550', reset: { label: 'Back to blue/500', onReset: fn() } } };
export const LongNames: Story = { args: { list: { closest: long.slice(0, 3), all: long }, currentId: long[1400].id, reset: { label: 'Back to blue/500', onReset: fn() } } };
export const NothingFits: Story = { args: { list: { closest: [], all: [] } } };
