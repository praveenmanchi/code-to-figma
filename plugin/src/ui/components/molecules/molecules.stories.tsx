import type { Meta, StoryObj } from '@storybook/react';
import { Badge, Button, LineIcon, Swatch, Text } from '../atoms';
import { Card, CardHeader, CardNote } from './Card';
import { Dialog } from './Dialog';
import { FooterBar, PageTitle } from './Page';
import { StatCard } from './StatCard';
import { ValueText } from './ValueText';

const meta = { title: 'Molecules/Building blocks' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const CardWithHeader: Story = {
  render: () => (
    <Card label="Source code">
      <CardHeader title="Source code" badge={<Badge>4 folders</Badge>} action={<Button size="sm">Edit</Button>} />
      <CardNote action={<Button icon={<LineIcon name="plus" />}>Add code folder</Button>}>Add as many folders as you need.</CardNote>
    </Card>
  ),
};
export const Stats: Story = {
  render: () => <div className="flex gap-px overflow-hidden rounded-card border border-default bg-track"><StatCard value={11} label="values updated" tone="info" /><StatCard value={30} label="values match code" tone="success" /><StatCard value={2} label="values still differ" tone="warning" /></div>,
};
export const Values: Story = {
  render: () => <div className="flex flex-col gap-2"><ValueText text="blue/550" swatch="#1A73E8" /><ValueText text="48" tone="muted" /><Swatch color="#D9480F" /></div>,
};
export const TitleAndFooter: Story = {
  render: () => <div className="flex flex-col gap-4"><PageTitle title="Settings" subtitle="Choose the code and the Figma files." /><FooterBar message="4 folders are ready."><Button variant="primary">Save settings</Button></FooterBar></div>,
};
export const Modal: Story = {
  render: () => <div><Dialog title="Update 11 variable values" description="Only Figma variables change." onClose={() => undefined} footer={<Button variant="primary">Update</Button>}><Text>Choose a branch.</Text></Dialog></div>,
};
