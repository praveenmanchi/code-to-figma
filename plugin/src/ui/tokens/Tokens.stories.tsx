import type { ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { cn } from '../lib/cn';
import { BACKGROUND_TOKENS, BORDER_TOKENS, RADIUS_TOKENS, TEXT_TOKENS, TYPE_SCALE } from './tokens';
import type { TokenSpec } from './tokens';

const TH = 'text-left text-caption font-semibold text-muted px-3 py-2 border-b border-default';
const TD = 'px-3 py-2 border-b border-default text-caption text-default align-middle';

function Table({ title, headers, children }: { title: string; headers: readonly string[]; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-section font-semibold text-default">{title}</h2>
      <div className="bg-surface border border-default rounded-card overflow-hidden">
        <table className="w-full border-collapse">
          <thead>
            <tr>{headers.map((h) => <th key={h} className={TH}>{h}</th>)}</tr>
          </thead>
          <tbody>{children}</tbody>
        </table>
      </div>
    </section>
  );
}

const COLOR_HEADERS = ['Swatch', 'Utility', 'CSS variable', 'Usage'] as const;

function ColorRows({ tokens, swatch }: { tokens: readonly TokenSpec[]; swatch: (t: TokenSpec) => ReactNode }) {
  return (
    <>
      {tokens.map((t) => (
        <tr key={t.utility}>
          <td className={TD}>{swatch(t)}</td>
          <td className={cn(TD, 'font-mono')}>{t.utility}</td>
          <td className={cn(TD, 'font-mono text-muted')}>{t.cssVar}</td>
          <td className={cn(TD, 'text-subtle')}>{t.usage}</td>
        </tr>
      ))}
    </>
  );
}

const bgSwatch = (t: TokenSpec) => <div className={cn('w-10 h-6 rounded-control-sm border border-default', t.utility)} />;
const textSwatch = (t: TokenSpec) => (
  <div className={cn('w-10 h-6 rounded-control-sm flex items-center justify-center text-section font-semibold', t.utility, t.utility.includes('on-') ? 'bg-strong' : 'bg-surface')}>Aa</div>
);
const borderSwatch = (t: TokenSpec) => <div className={cn('w-10 h-6 rounded-control-sm border-2 bg-surface', t.utility)} />;

function Colors() {
  return (
    <div className="flex flex-col gap-6">
      <Table title="Background" headers={COLOR_HEADERS}><ColorRows tokens={BACKGROUND_TOKENS} swatch={bgSwatch} /></Table>
      <Table title="Text" headers={COLOR_HEADERS}><ColorRows tokens={TEXT_TOKENS} swatch={textSwatch} /></Table>
      <Table title="Border" headers={COLOR_HEADERS}><ColorRows tokens={BORDER_TOKENS} swatch={borderSwatch} /></Table>
    </div>
  );
}

function Typography() {
  return (
    <Table title="Type scale" headers={['Sample', 'Utility', 'CSS variable', 'Size', 'Usage']}>
      {TYPE_SCALE.map((t) => (
        <tr key={t.utility}>
          <td className={TD}><span className={cn(t.utility, 'text-default')}>Code → Figma</span></td>
          <td className={cn(TD, 'font-mono')}>{t.utility}</td>
          <td className={cn(TD, 'font-mono text-muted')}>{`--${t.utility}`}</td>
          <td className={cn(TD, 'font-mono text-muted')}>{`${t.size}px`}</td>
          <td className={cn(TD, 'text-subtle')}>{t.usage}</td>
        </tr>
      ))}
    </Table>
  );
}

function Radii() {
  return (
    <Table title="Radius" headers={['Sample', 'Utility', 'CSS variable', 'Value', 'Usage']}>
      {RADIUS_TOKENS.map((t) => (
        <tr key={t.utility}>
          <td className={TD}><div className={cn('w-12 h-8 bg-brand-subtle border border-focus', t.utility)} /></td>
          <td className={cn(TD, 'font-mono')}>{t.utility}</td>
          <td className={cn(TD, 'font-mono text-muted')}>{`--radius-${t.utility.replace('rounded-', '')}`}</td>
          <td className={cn(TD, 'font-mono text-muted')}>{`${t.px}px`}</td>
          <td className={cn(TD, 'text-subtle')}>{t.usage}</td>
        </tr>
      ))}
    </Table>
  );
}

const meta = {
  title: 'Foundations/Tokens',
  parameters: { layout: 'padded' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ColorTokens: Story = { name: 'Colours', render: () => <Colors /> };
export const TypeScale: Story = { name: 'Typography', render: () => <Typography /> };
export const RadiusTokens: Story = { name: 'Radius', render: () => <Radii /> };
export const All: Story = {
  render: () => (
    <div className="flex flex-col gap-8">
      <Colors />
      <Typography />
      <Radii />
    </div>
  ),
};
