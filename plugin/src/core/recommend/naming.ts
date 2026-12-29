// Names for variables the plugin proposes to create.
import type { PropertyDiff, SpecState, VariableCatalog, VariantSelection } from '../../shared/spec';

export interface NameParts {
  /** The Figma master's name, so every link of a mapping proposes the same variable. */
  readonly componentName: string;
  readonly fieldSlug: string;
  readonly state: SpecState;
  readonly variant?: VariantSelection;
}

function slug(input: string): string {
  return input
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w !== '')
    .join('-')
    .toLowerCase();
}

/**
 * Variant a property belongs to, in Figma's terms where possible: its own Figma variant, else the one of another
 * property of the same comparison, else the code variant. Code variant names differ per platform, Figma's do not.
 */
export function slotVariant(diff: PropertyDiff, diffs: readonly PropertyDiff[]): VariantSelection | undefined {
  if (diff.figma) return diff.figma.variant;
  const sibling = diffs.find((d) => d.figma !== undefined);
  return sibling?.figma ? sibling.figma.variant : diff.variant;
}

/**
 * `${component}/${variant values…}/${field}/${state}`, e.g. "button/bg/pressed". Never derived from a code token:
 * the variable is shared by every platform linked to the component.
 */
export function newVariableName(parts: NameParts): string {
  const variant = parts.variant ? Object.keys(parts.variant).sort().map((k) => slug(parts.variant?.[k] ?? '')) : [];
  const segments = [slug(parts.componentName) || 'component', ...variant, parts.fieldSlug, parts.state];
  return segments.filter((s) => s !== '').join('/');
}

/** Whether a variable name is `name`, or `name` with the number uniqueName gave it. */
export function isNamed(variableName: string, name: string): boolean {
  const [a, b] = [variableName.toLowerCase(), name.toLowerCase()];
  return a === b || (a.startsWith(`${b}-`) && /^\d+$/.test(a.slice(b.length + 1)));
}

/** Appends -2, -3 … when the collection already has a variable with that name. */
export function uniqueName(catalog: VariableCatalog, collectionId: string, name: string): string {
  const taken = new Set(catalog.variables.filter((v) => v.collectionId === collectionId).map((v) => v.name.toLowerCase()));
  if (!taken.has(name.toLowerCase())) return name;
  let n = 2;
  while (taken.has(`${name}-${n}`.toLowerCase())) n += 1;
  return `${name}-${n}`;
}
