import { describe, expect, it } from 'vitest';
import { recommend, withAction, type RecommendContext } from './recommend';
import { BLUE, WHITE, catalog, codeProp, diff, figmaProp, iosTarget, newExtTarget, px, rgb, webTarget } from './fixtures';
import type { PropertyDiff } from '../../shared/spec';

const ctx = (over: Partial<RecommendContext> = {}): RecommendContext => ({
  catalog, target: iosTarget, componentName: 'Button', usage: {}, writeCodeSyntax: true, ...over,
});
const one = (d: PropertyDiff, over: Partial<RecommendContext> = {}) => recommend([d], ctx(over))[0];

const radiusMismatch = diff({ field: 'radius', status: 'mismatch', code: codeProp('radius', px(12), 'Radius.md'), figma: figmaProp('radius', px(8), 'v-radius') });

describe('recommend — keep rows', () => {
  it('keeps matches unselected', () => {
    const rec = one(diff({ field: 'radius', status: 'match', code: codeProp('radius', px(8)), figma: figmaProp('radius', px(8), 'v-radius') }));
    expect(rec).toMatchObject({ action: 'keep', options: ['keep', 'ignore'], selected: false, reason: 'Matches Figma (button/radius)' });
    expect(rec?.variable?.id).toBe('v-radius');
  });
  it('keeps an unbound match with a plain reason', () => {
    expect(one(diff({ field: 'gap', status: 'match' }))?.reason).toBe('Matches Figma');
  });
  it('keeps missing-in-code rows and writes no code syntax', () => {
    const rec = one(diff({ field: 'opacity', status: 'missing-in-code', label: 'Opacity', figma: figmaProp('opacity', px(0.5), 'v-disabled') }));
    expect(rec).toMatchObject({ action: 'keep', options: ['keep', 'ignore'], selected: false, codeSyntax: undefined });
    expect(rec?.reason).toContain('code has no opacity');
  });
  it('returns one recommendation per diff, in order', () => {
    const recs = recommend([radiusMismatch, diff({ field: 'gap', status: 'match' })], ctx());
    expect(recs.map((r) => r.diffId)).toEqual(['radius|default|', 'gap|default|']);
  });
});

describe('recommend — bound variable differs', () => {
  it('prefers an alias to a primitive that resolves exactly to the code value', () => {
    const rec = one(radiusMismatch, { usage: { 'v-radius': ['Button', 'Chip', 'chip', 'Chip', 'button '] } });
    expect(rec).toMatchObject({ action: 'alias', options: ['alias', 'override', 'keep', 'ignore'], selected: true, scope: 'all-brands' });
    expect(rec?.targetVariable?.id).toBe('radius-12');
    expect(rec?.value).toEqual({ type: 'number', value: 12 });
    expect(rec?.affectedComponents).toEqual(['Chip', 'chip']);
    expect(rec?.reason).toBe('Alias button/radius → radius/12 in Brand · iOS (all brands)');
    expect(rec?.codeSyntax).toBe('Radius.md');
  });
  it('recommends override when the only exact match is a sibling in the same collection', () => {
    const d = diff({ field: 'height', status: 'mismatch', code: codeProp('height', px(52)), figma: figmaProp('height', px(48), 'v-height') });
    const rec = one(d);
    expect(rec).toMatchObject({ action: 'override', options: ['override', 'alias', 'keep', 'ignore'] });
    expect(rec?.targetVariable?.id).toBe('v-size-52');
    expect(rec?.reason).toBe('Override button/height = 52 in Brand · iOS (all brands)');
  });
  it('offers only override when nothing else resolves to the value; colours use the brand scope', () => {
    const d = diff({ field: 'foreground', status: 'near', code: codeProp('foreground', rgb(0.98, 0.98, 0.98)), figma: figmaProp('foreground', WHITE, 'v-label') });
    const rec = one(d);
    expect(rec).toMatchObject({ action: 'override', options: ['override', 'keep', 'ignore'], scope: 'this-brand' });
    expect(rec?.reason).toBe('Override text/on-primary = #FAFAFA in Brand · iOS (Acme)');
  });
  it('aliases a colour to the primitive rather than the brand variable that aliases it', () => {
    const d = diff({ field: 'foreground', status: 'mismatch', code: codeProp('foreground', BLUE), figma: figmaProp('foreground', WHITE, 'v-label') });
    expect(one(d)?.targetVariable?.id).toBe('blue-500');
  });
  it('never aliases to a variable whose chain runs through the bound variable', () => {
    const d = diff({ field: 'background', status: 'mismatch', code: codeProp('background', rgb(0.2, 0.2, 0.2)), figma: figmaProp('background', BLUE, 'blue-500') });
    const rec = one(d);
    expect(rec?.options).not.toContain('alias');
  });
  it('writes base Brand values when there is no extension and says so', () => {
    const rec = one(radiusMismatch, { target: webTarget });
    expect(rec?.reason).toBe('Alias button/radius → radius/12 in base Brand (all brands) — no platform extension');
  });
  it('names the extension that will be created', () => {
    const d = diff({ field: 'height', status: 'mismatch', code: codeProp('height', px(60)), figma: figmaProp('height', px(44), 'v-height') });
    expect(one(d, { target: newExtTarget })?.reason).toBe('Override button/height = 60 in Brand · Android (all brands)');
  });
  it('does not override a bound variable missing from the catalog (it cannot be written)', () => {
    const d = diff({ field: 'gap', status: 'mismatch', code: codeProp('gap', px(6)), figma: figmaProp('gap', px(4), 'unknown-var') });
    const rec = one(d);
    expect(rec?.options).not.toContain('override');
    expect(rec?.reason).toMatch(/Not overriding: the variable is not in the loaded catalog/);
  });
  it('keeps rows whose code value cannot be resolved', () => {
    const d = diff({ field: 'radius', status: 'mismatch', code: codeProp('radius', undefined, 'Radius.dynamic'), figma: figmaProp('radius', px(8), 'v-radius') });
    expect(one(d)).toMatchObject({ action: 'keep', selected: false, reason: "Code value of Radius.dynamic can't be resolved statically — review manually" });
  });
  it('omits code syntax when writeCodeSyntax is off', () => {
    expect(one(radiusMismatch, { writeCodeSyntax: false })?.codeSyntax).toBeUndefined();
  });
});

describe('recommend — unbound', () => {
  it('binds by code syntax first', () => {
    const d = diff({ field: 'background', status: 'unbound', code: codeProp('background', rgb(0, 0, 0), ' color.brandprimary '), figma: figmaProp('background', rgb(0, 0, 0)) });
    const rec = one(d);
    expect(rec).toMatchObject({ action: 'bind', options: ['bind', 'create-variable', 'keep', 'ignore'], selected: true });
    expect(rec?.targetVariable?.id).toBe('v-primary');
    expect(rec?.reason).toBe('Bind to brand/primary (code syntax matches color.brandprimary)');
  });
  it('binds by name similarity when no code syntax matches', () => {
    const d = diff({ field: 'radius', status: 'unbound', code: codeProp('radius', px(10), '@dimen/radius_md'), figma: figmaProp('radius', px(10)) });
    const rec = one(d, { target: { ...iosTarget, platform: 'android' } });
    expect(rec?.targetVariable?.name).toBe('radius/md');
    expect(rec?.reason).toContain('name matches @dimen/radius_md');
  });
  it('binds by exact value in the target when the token name is unknown', () => {
    const d = diff({ field: 'height', status: 'near', code: codeProp('height', px(48)), figma: figmaProp('height', px(47)) });
    const rec = one(d);
    expect(rec?.targetVariable?.id).toBe('v-height');
    expect(rec?.reason).toBe('Bind to button/height (same value)');
  });
  it('creates a variable named after the component, field and state when nothing matches', () => {
    const d = diff({ field: 'background', status: 'unbound', state: 'pressed', code: codeProp('background', rgb(0, 0.2, 0.6), undefined, 'pressed'), figma: figmaProp('background', rgb(0, 0.2, 0.5)) });
    const rec = one(d);
    expect(rec).toMatchObject({ action: 'create-variable', options: ['create-variable', 'keep', 'ignore'], scope: 'this-brand' });
    expect(rec?.newVariable).toEqual({
      name: 'button/bg/pressed', collectionId: 'brand', resolvedType: 'COLOR', scopes: ['FRAME_FILL', 'SHAPE_FILL'], value: rgb(0, 0.2, 0.5),
    });
    expect(rec?.value).toEqual(rgb(0, 0.2, 0.6));
    expect(rec?.reason).toBe('Create button/bg/pressed = #003399 and bind it');
  });
  it('seeds the new variable with the Figma value, also without an extension', () => {
    const d = diff({ field: 'gap', status: 'unbound', code: codeProp('gap', px(7)), figma: figmaProp('gap', px(5)) });
    expect(one(d, { target: webTarget })?.newVariable?.value).toEqual({ type: 'number', value: 5 });
  });
  it('keeps when nothing matches and the code value is unknown', () => {
    const d = diff({ field: 'gap', status: 'unbound', code: codeProp('gap', undefined) });
    expect(one(d)).toMatchObject({ action: 'keep', selected: false });
  });
});

describe('recommend — missing in Figma', () => {
  it('creates a platform-neutral variable (not named after the token) and notes the missing state', () => {
    const d = diff({ field: 'background', status: 'missing-in-figma', state: 'pressed', label: 'Pressed background', code: codeProp('background', rgb(0, 0.3, 0.9), 'Color.brandPrimaryPressed', 'pressed') });
    const rec = one(d);
    expect(rec?.action).toBe('create-variable');
    expect(rec?.newVariable?.name).toBe('button/bg/pressed');
    expect(rec?.newVariable?.value).toEqual(rgb(0, 0.3, 0.9));
    expect(rec?.reason).toContain('Figma component lacks the Pressed state — add a Pressed variant and bind it');
  });
  it('offers bind as an alternative when a variable already matches', () => {
    const d = diff({ field: 'radius', status: 'missing-in-figma', label: 'Corner radius', code: codeProp('radius', px(12), 'Radius.md') });
    const rec = one(d);
    expect(rec?.options).toEqual(['create-variable', 'bind', 'keep', 'ignore']);
    expect(rec?.newVariable?.name).toBe('button/radius/default');
    expect(rec?.reason).toContain('Figma component has no corner radius — add it and bind it');
  });
  it('falls back to bind when the code value is unknown but the token matches', () => {
    const d = diff({ field: 'background', status: 'missing-in-figma', code: codeProp('background', undefined, 'Color.brandPrimary') });
    expect(one(d)).toMatchObject({ action: 'bind', options: ['bind', 'keep', 'ignore'] });
  });
});

describe('withAction', () => {
  const rec = recommend([radiusMismatch], ctx())[0];
  if (!rec) throw new Error('fixture');
  it('switches to another offered option and recomputes the reason', () => {
    const next = withAction(rec, 'override', { catalog, target: iosTarget });
    expect(next).toMatchObject({ action: 'override', selected: true, reason: 'Override button/radius = 12 in Brand · iOS (all brands)' });
    expect(rec.action).toBe('alias');
  });
  it('uses a neutral reason without context', () => {
    expect(withAction(rec, 'override').reason).toBe('Override button/radius = 12 (all brands)');
  });
  it('deselects for keep and ignore', () => {
    expect(withAction(rec, 'keep')).toMatchObject({ selected: false, reason: 'Kept as is — nothing will be written' });
    expect(withAction(rec, 'ignore')).toMatchObject({ selected: false, reason: 'Ignored — nothing will be written' });
  });
  it('returns the same object for an action it does not offer', () => {
    expect(withAction(rec, 'bind')).toBe(rec);
  });
  it('keeps the original reason when re-selecting keep on a keep row', () => {
    const keepRec = recommend([diff({ field: 'gap', status: 'match' })], ctx())[0];
    if (!keepRec) throw new Error('fixture');
    expect(withAction(keepRec, 'keep').reason).toBe('Matches Figma');
  });
  it('carries the missing-state note when switching to create', () => {
    const d = diff({ field: 'radius', status: 'missing-in-figma', label: 'Corner radius', code: codeProp('radius', px(12), 'Radius.md') });
    const r = recommend([d], ctx())[0];
    if (!r) throw new Error('fixture');
    const bound = withAction(r, 'bind', { catalog, target: iosTarget, diff: d });
    expect(bound.reason).toMatch(/^Bind to radius\/(md|12)\. Figma component has no corner radius/);
  });
});
