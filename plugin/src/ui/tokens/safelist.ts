// tokens.ts builds utility names with template strings, which Tailwind's source scanner cannot see.
// Every colour utility is therefore listed literally here so the token gallery swatches (Tokens.stories.tsx) get real CSS.
// Only Tailwind reads this; tokens.test.ts keeps it in sync with tokens.ts.
export const TOKEN_UTILITY_SAFELIST = `
  bg-canvas bg-surface bg-header bg-subtle bg-strong bg-brand bg-brand-hover bg-brand-subtle bg-selected
  bg-success-subtle bg-warning-subtle bg-danger bg-danger-hover bg-danger-subtle bg-accent bg-track bg-reading
  bg-stage bg-spacing bg-scrim text-default text-subtle text-muted text-placeholder text-disabled text-on-brand
  text-on-strong text-on-stage text-brand text-edited text-info text-success text-success-strong text-warning
  text-warning-strong text-danger text-danger-strong border-default border-strong border-field border-hover
  border-focus border-edited border-differs border-info border-success border-warning border-danger
  border-danger-strong border-spacing
`;
