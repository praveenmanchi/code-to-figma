// Defensive validation of a ChangeSet arriving from the UI (or an imported JSON file). Pure.
import type { ChangeOp, ChangeSet, CodeSyntaxPlatform, VariableType, VariableValue } from '../../shared/spec';
import { SPEC_FIELDS } from '../../shared/spec';
import type { SpecField } from '../../shared/spec';

export const KNOWN_SCOPES: readonly string[] = [
  'ALL_SCOPES', 'TEXT_CONTENT', 'CORNER_RADIUS', 'WIDTH_HEIGHT', 'GAP', 'ALL_FILLS', 'FRAME_FILL', 'SHAPE_FILL',
  'TEXT_FILL', 'STROKE_COLOR', 'STROKE_FLOAT', 'EFFECT_FLOAT', 'EFFECT_COLOR', 'OPACITY', 'COLOR_OPACITY',
  'FONT_FAMILY', 'FONT_STYLE', 'FONT_WEIGHT', 'FONT_SIZE', 'LINE_HEIGHT', 'LETTER_SPACING', 'PARAGRAPH_SPACING',
  'PARAGRAPH_INDENT',
];

const VARIABLE_TYPES: readonly VariableType[] = ['COLOR', 'FLOAT', 'STRING', 'BOOLEAN'];
const PLATFORMS: readonly CodeSyntaxPlatform[] = ['WEB', 'ANDROID', 'iOS'];

type Rec = Readonly<Record<string, unknown>>;

function isRecord(value: unknown): value is Rec {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function str(o: Rec, key: string, where: string): string {
  const v = o[key];
  if (typeof v !== 'string' || v.length === 0) throw new Error(`${where}: "${key}" must be a non-empty string.`);
  return v;
}

function strList(o: Rec, key: string, where: string, allowEmpty: boolean): string[] {
  const v = o[key];
  if (!Array.isArray(v) || v.some((x) => typeof x !== 'string' || x.length === 0)) {
    throw new Error(`${where}: "${key}" must be a list of strings.`);
  }
  if (!allowEmpty && v.length === 0) throw new Error(`${where}: "${key}" must not be empty.`);
  return v as string[];
}

function oneOf<T extends string>(o: Rec, key: string, allowed: readonly T[], where: string): T {
  const v = o[key];
  const found = allowed.find((a) => a === v);
  if (found === undefined) throw new Error(`${where}: "${key}" must be one of ${allowed.join(', ')}.`);
  return found;
}

const unit = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 1;

export function parseVariableValue(input: unknown, where: string): VariableValue {
  if (!isRecord(input)) throw new Error(`${where}: value must be an object.`);
  switch (input.type) {
    case 'color':
      if (![input.r, input.g, input.b, input.a].every(unit)) throw new Error(`${where}: colour channels must be 0–1.`);
      return { type: 'color', r: input.r as number, g: input.g as number, b: input.b as number, a: input.a as number };
    case 'number':
      if (typeof input.value !== 'number' || !Number.isFinite(input.value)) throw new Error(`${where}: number value is invalid.`);
      return { type: 'number', value: input.value };
    case 'string':
      if (typeof input.value !== 'string') throw new Error(`${where}: string value is invalid.`);
      return { type: 'string', value: input.value };
    case 'boolean':
      if (typeof input.value !== 'boolean') throw new Error(`${where}: boolean value is invalid.`);
      return { type: 'boolean', value: input.value };
    case 'alias':
      return { type: 'alias', id: str(input, 'id', where) };
    default:
      throw new Error(`${where}: unknown value type.`);
  }
}

function parseValues(input: unknown, where: string): Record<string, VariableValue> {
  if (!isRecord(input) || Object.keys(input).length === 0) throw new Error(`${where}: "values" needs at least one mode.`);
  return Object.fromEntries(Object.entries(input).map(([mode, v]) => [mode, parseVariableValue(v, `${where} (mode ${mode})`)]));
}

function parseCreateVariable(o: Rec, where: string): ChangeOp {
  const scopes = strList(o, 'scopes', where, true);
  const unknown = scopes.find((s) => !KNOWN_SCOPES.includes(s));
  if (unknown !== undefined) throw new Error(`${where}: unknown scope "${unknown}".`);
  return {
    op: 'create-variable',
    tempId: str(o, 'tempId', where),
    name: str(o, 'name', where),
    collectionId: str(o, 'collectionId', where),
    resolvedType: oneOf(o, 'resolvedType', VARIABLE_TYPES, where),
    scopes,
    values: parseValues(o.values, where),
  };
}

/** The optional field of a value write (it decides the opacity scale). */
function parseField(o: Rec, where: string): { field?: SpecField } {
  return o.field === undefined ? {} : { field: oneOf<SpecField>(o, 'field', SPEC_FIELDS, where) };
}

function parseOp(input: unknown, index: number): ChangeOp {
  const where = `Step ${index + 1}`;
  if (!isRecord(input)) throw new Error(`${where}: must be an object.`);
  switch (input.op) {
    case 'create-extension':
      return { op: 'create-extension', tempId: str(input, 'tempId', where), parentCollectionId: str(input, 'parentCollectionId', where), name: str(input, 'name', where) };
    case 'create-mode':
      return { op: 'create-mode', tempId: str(input, 'tempId', where), collectionId: str(input, 'collectionId', where), name: str(input, 'name', where), copyFromModeId: str(input, 'copyFromModeId', where) };
    case 'create-variable':
      return parseCreateVariable(input, where);
    case 'set-override':
      return { op: 'set-override', variableId: str(input, 'variableId', where), collectionId: str(input, 'collectionId', where), parentModeIds: strList(input, 'parentModeIds', where, false), value: parseVariableValue(input.value, where), ...parseField(input, where) };
    case 'set-value':
      return { op: 'set-value', variableId: str(input, 'variableId', where), modeIds: strList(input, 'modeIds', where, false), value: parseVariableValue(input.value, where), ...parseField(input, where) };
    case 'bind':
      return { op: 'bind', nodeId: str(input, 'nodeId', where), field: oneOf<SpecField>(input, 'field', SPEC_FIELDS, where), variableId: str(input, 'variableId', where) };
    case 'set-code-syntax':
      return { op: 'set-code-syntax', variableId: str(input, 'variableId', where), platform: oneOf(input, 'platform', PLATFORMS, where), value: str(input, 'value', where) };
    default:
      throw new Error(`${where}: unknown operation "${String(input.op)}".`);
  }
}

/** `targets`, or the single `target` of a file exported before one change set could cover several modes. */
function parseTargets(input: Rec): ChangeSet['targets'] {
  const targets: unknown = input.targets === undefined ? [input.target] : input.targets;
  if (!Array.isArray(targets) || !targets.every(isRecord)) throw new Error('The change set has no compare target.');
  return targets as unknown as ChangeSet['targets'];
}

/** Validates the envelope and every op. Throws an Error with a user-facing message on the first problem. */
export function parseChangeSet(input: unknown): ChangeSet {
  if (!isRecord(input)) throw new Error('The change set is not a valid object.');
  if (input.version !== 1) throw new Error('Unsupported change set version (expected 1).');
  if (!Array.isArray(input.ops)) throw new Error('The change set has no list of steps.');
  const targets = parseTargets(input);
  const ops = input.ops.map((op: unknown, i: number) => parseOp(op, i));
  const { target: _old, ...envelope } = input;
  return { ...(envelope as unknown as ChangeSet), targets, ops };
}
