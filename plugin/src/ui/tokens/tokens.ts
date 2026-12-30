// Token catalogue (names only) used by Storybook's token gallery and the token tests. Values: ../styles/tokens.css.

export interface TokenSpec {
  /** Tailwind utility, e.g. "bg-surface". */
  readonly utility: string;
  /** CSS custom property, e.g. "--background-color-surface". */
  readonly cssVar: string;
  readonly usage: string;
}

const bg = (name: string, usage: string): TokenSpec => ({ utility: `bg-${name}`, cssVar: `--background-color-${name}`, usage });
const fg = (name: string, usage: string): TokenSpec => ({ utility: `text-${name}`, cssVar: `--text-color-${name}`, usage });
const bd = (name: string, usage: string): TokenSpec => ({ utility: `border-${name}`, cssVar: `--border-color-${name}`, usage });

export const BACKGROUND_TOKENS: readonly TokenSpec[] = [
  bg('canvas', 'App background'),
  bg('surface', 'Cards, inputs, bars'),
  bg('header', 'Raised: hover of rows and buttons'),
  bg('subtle', 'Deepest step: inputs, code values, trays, preview panes'),
  bg('strong', 'Checked box'),
  bg('brand', 'Primary action'),
  bg('brand-hover', 'Primary action hover'),
  bg('brand-subtle', 'Info alert, blue badge'),
  bg('selected', 'Chosen row or filter'),
  bg('success-subtle', 'Success alert and badge'),
  bg('warning-subtle', 'Warning alert and badge'),
  bg('danger', 'Destructive action'),
  bg('danger-hover', 'Destructive action hover'),
  bg('danger-subtle', 'Error alert and badge'),
  bg('accent', 'New variable badge'),
  bg('track', 'Progress track'),
  bg('reading', 'Progress'),
  bg('stage', 'Light ground behind the previews of components'),
  bg('spacing', 'Padding strips in the by-part preview'),
  bg('scrim', 'Behind dialogs'),
];

export const TEXT_TOKENS: readonly TokenSpec[] = [
  fg('default', 'Primary text, headings'),
  fg('subtle', 'Secondary labels'),
  fg('muted', 'Helper text, table headers'),
  fg('placeholder', 'Input placeholder'),
  fg('disabled', 'Disabled text'),
  fg('on-brand', 'Text on brand fill'),
  fg('on-strong', 'Mark in a checked box'),
  fg('on-stage', 'Text on the light stage'),
  fg('brand', 'Links'),
  fg('edited', 'Values changed here'),
  fg('info', 'Blue badge, info alert'),
  fg('success', 'Success icon'),
  fg('success-strong', 'Success text'),
  fg('warning', 'Values that differ from code'),
  fg('warning-strong', 'Warning alert body'),
  fg('danger', 'Errors'),
  fg('danger-strong', 'Error alert body'),
];

export const BORDER_TOKENS: readonly TokenSpec[] = [
  bd('default', 'Cards, inputs, dividers'),
  bd('strong', 'Unchecked controls'),
  bd('field', 'Inputs and selects'),
  bd('hover', 'Input hover'),
  bd('focus', 'Focused input'),
  bd('edited', 'Edited cell, selected mode'),
  bd('differs', 'Cell that differs from code'),
  bd('info', 'Info alert'),
  bd('success', 'Success alert'),
  bd('warning', 'Warning alert'),
  bd('danger', 'Error alert'),
  bd('danger-strong', 'Invalid input'),
  bd('spacing', 'Component outline in the by-part preview'),
];

export const TYPE_SCALE = [
  { utility: 'text-caption', size: 12, usage: 'Notes, table headers, badges, small buttons' },
  { utility: 'text-code', size: 13, usage: 'Variable names, paths and code values' },
  { utility: 'text-body', size: 14, usage: 'Body text, inputs, buttons, card titles' },
  { utility: 'text-lead', size: 16, usage: 'Section titles, banner text' },
  { utility: 'text-section', size: 18, usage: 'Dialog titles' },
  { utility: 'text-stat', size: 20, usage: 'Stat numbers, screen titles when narrow' },
  { utility: 'text-heading', size: 28, usage: 'Screen titles' },
  { utility: 'text-display', size: 48, usage: 'Start banner headline' },
] as const;

export const RADIUS_TOKENS = [
  { utility: 'rounded-checkbox', px: 4, usage: 'Checkboxes, swatches' },
  { utility: 'rounded-control-sm', px: 5, usage: 'Small buttons' },
  { utility: 'rounded-control', px: 6, usage: 'Buttons, inputs, selects' },
  { utility: 'rounded-card', px: 10, usage: 'Cards, alerts, tables' },
  { utility: 'rounded-dialog', px: 10, usage: 'Dialogs' },
  { utility: 'rounded-pill', px: 4, usage: 'Badges' },
  { utility: 'rounded-round', px: 999, usage: 'Step numbers, dots, progress' },
] as const;
