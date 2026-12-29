// Variant props from Swift enums (`enum Style { case primary, secondary }`) and their defaults
// from stored properties (`var style: Style = .primary`).
import type { VariantProp } from '../../../shared/spec';
import { findMatchingBrace } from '../../discovery/text';
import { splitTopLevel, type SwiftSource } from './swiftSource';

interface EnumDecl {
  readonly name: string;
  readonly cases: readonly string[];
  readonly nested: boolean;
}

interface PropertyRef {
  readonly offset: number;
  readonly prop: string;
  readonly enumName: string;
  readonly defaultValue?: string;
}

function enumCases(body: string): string[] {
  const cases: string[] = [];
  for (const m of body.matchAll(/\bcase\s+([^\n;]+)/g)) {
    for (const part of splitTopLevel(m[1])) {
      const name = /^`?([A-Za-z_]\w*)/.exec(part)?.[1];
      if (name && !cases.includes(name)) cases.push(name);
    }
  }
  return cases;
}

function findEnums(src: SwiftSource): EnumDecl[] {
  const out: EnumDecl[] = [];
  for (const m of src.code.matchAll(/\benum\s+([A-Za-z_]\w*)\s*(?::[^{]*)?\{/g)) {
    const open = (m.index ?? 0) + m[0].length - 1;
    const close = findMatchingBrace(src.code, open);
    const cases = enumCases(src.code.slice(open + 1, close));
    const nested = open > src.start && close <= src.end && !(src.start === 0 && src.end === src.text.length);
    if (cases.length > 0) out.push({ name: m[1], cases, nested });
  }
  return out;
}

function findProperties(src: SwiftSource, enumNames: ReadonlySet<string>): PropertyRef[] {
  const body = src.code.slice(src.start, src.end);
  const out: PropertyRef[] = [];
  for (const m of body.matchAll(/\b(?:var|let)\s+([A-Za-z_]\w*)\s*:\s*([A-Za-z_][\w.]*)\s*(?:=\s*\.([A-Za-z_]\w*))?/g)) {
    const enumName = m[2].split('.').pop() ?? m[2];
    if (enumNames.has(enumName)) out.push({ offset: m.index ?? 0, prop: m[1], enumName, ...(m[3] ? { defaultValue: m[3] } : {}) });
  }
  for (const m of body.matchAll(/\b(?:var|let)\s+([A-Za-z_]\w*)\s*=\s*([A-Za-z_]\w*)\.([A-Za-z_]\w*)/g)) {
    if (enumNames.has(m[2])) out.push({ offset: m.index ?? 0, prop: m[1], enumName: m[2], defaultValue: m[3] });
  }
  return [...out].sort((a, b) => a.offset - b.offset);
}

function lowerFirst(s: string): string {
  return s.charAt(0).toLowerCase() + s.slice(1);
}

/** Enums nested in the type, or used by one of its stored properties, become variant props. */
export function swiftVariantProps(src: SwiftSource): VariantProp[] {
  const enums = findEnums(src);
  const props = findProperties(src, new Set(enums.map((e) => e.name)));
  const out: VariantProp[] = [];
  for (const e of enums) {
    const ref = props.find((p) => p.enumName === e.name);
    if (!ref && !e.nested) continue;
    const defaultValue = ref?.defaultValue && e.cases.includes(ref.defaultValue) ? ref.defaultValue : undefined;
    const name = ref?.prop ?? lowerFirst(e.name);
    if (out.some((v) => v.name === name)) continue;
    out.push({ name, values: e.cases, ...(defaultValue ? { defaultValue } : {}) });
  }
  return out;
}
