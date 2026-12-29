// Name and value synonyms used to line code variant props up with Figma variant props.

export type PropGroup = 'style' | 'size' | 'state' | 'enabled' | 'disabled' | 'icon';

const PROP_GROUPS: Readonly<Record<string, PropGroup>> = {
  style: 'style',
  variant: 'style',
  type: 'style',
  kind: 'style',
  hierarchy: 'style',
  emphasis: 'style',
  appearance: 'style',
  size: 'size',
  scale: 'size',
  state: 'state',
  status: 'state',
  isenabled: 'enabled',
  enabled: 'enabled',
  isdisabled: 'disabled',
  disabled: 'disabled',
  icon: 'icon',
  leadingicon: 'icon',
  trailingicon: 'icon',
  hasicon: 'icon',
  showicon: 'icon',
};

const VALUE_CANON: Readonly<Record<string, string>> = {
  xs: 'xs', xsmall: 'xs', extrasmall: 'xs',
  sm: 'small', small: 'small', s: 'small',
  md: 'medium', medium: 'medium', m: 'medium', default: 'medium', regular: 'medium',
  lg: 'large', large: 'large', l: 'large',
  xl: 'xl', xlarge: 'xl', extralarge: 'xl',
  primary: 'primary', filled: 'primary', solid: 'primary',
  secondary: 'secondary', outline: 'secondary', outlined: 'secondary',
  tertiary: 'tertiary', text: 'tertiary', ghost: 'tertiary', plain: 'tertiary',
};

/** Lowercase and drop spaces, dashes and underscores: "Leading Icon" → "leadingicon". */
export function squash(s: string): string {
  return s.toLowerCase().replace(/[\s_\-]+/g, '');
}

export function propGroup(name: string): PropGroup | undefined {
  return PROP_GROUPS[squash(name)];
}

/** Figma prop groups that can stand in for a code prop group. */
export function figmaGroupsFor(group: PropGroup): readonly PropGroup[] {
  if (group === 'enabled' || group === 'disabled') return ['state', group];
  return [group];
}

export function canonicalValue(v: string): string {
  const s = squash(v);
  return VALUE_CANON[s] ?? s;
}

const ENABLED_WORDS: ReadonlySet<string> = new Set(['default', 'enabled', 'rest', 'normal', 'idle']);

/** Find the Figma value for an enabled / disabled boolean code value ("true" / "false"). */
export function booleanStateValue(
  group: 'enabled' | 'disabled',
  codeValue: string,
  figmaValues: readonly string[],
): string | undefined {
  const v = squash(codeValue);
  if (v !== 'true' && v !== 'false') return undefined;
  const isDisabled = (group === 'disabled') === (v === 'true');
  return isDisabled
    ? figmaValues.find((f) => squash(f) === 'disabled')
    : figmaValues.find((f) => ENABLED_WORDS.has(squash(f)));
}
