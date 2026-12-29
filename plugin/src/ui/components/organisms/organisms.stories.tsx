import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import type { SpecBox } from '../../lib/specRender';
import { Header } from './Header';
import { HelpDialog } from './HelpDialog';
import { SpecPane } from './SpecPane';

const meta = { title: 'Organisms/Building blocks' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const box: SpecBox = { width: 96, height: 48, paddingX: 16, radius: 12, background: '#1F5EFF', foreground: '#FFFFFF', borderWidth: 0, fontSize: 17, fontWeight: 600, fontFamily: 'Inter', opacity: 1, label: 'Button' } as SpecBox;
const actions = { onStep: fn(), onHome: fn(), onSettings: fn(), onHelp: fn() };

export const HeaderOnStart: Story = { render: () => <Header {...actions} /> };
export const HeaderOnVariables: Story = { render: () => <Header {...actions} current={2} /> };
export const Help: Story = { render: () => <div><HelpDialog results={[{ id: 'main', label: 'Main thread', status: 'pass', detail: 'Answers' }]} running={false} onRun={fn()} onClose={fn()} /></div> };
export const Preview: Story = {
  render: () => <SpecPane title="Figma" subtitle="iOS mode" box={box} scale={2} items={[{ label: 'Background', text: '#1F5EFF', swatch: '#1F5EFF', differs: false }, { label: 'Height', text: '48', differs: true }]} />,
};
