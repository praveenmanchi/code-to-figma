import { describe, expect, it } from 'vitest';
import { targetFor } from '../../core/mapping';
import type { ModeChoice } from '../../shared/spec';
import { ANDROID_EXT_ID, BRAND_ID, MOCK_CATALOG } from '../dev/mockCatalog';
import { figmaTargetLabel, modeTargetKey, modeTargetOf, targetModeName, targetSummary } from './target';

const cols = MOCK_CATALOG.collections;
const target = (choice: ModeChoice) => targetFor(choice, cols, 'android')!;
const base = target({ kind: 'existing', collectionId: BRAND_ID, modeId: '1:1' });
const extended = target({ kind: 'existing', collectionId: ANDROID_EXT_ID, modeId: '2:1' });
const fresh = target({ kind: 'new', collectionId: BRAND_ID, name: 'Web promo' });

describe('labels', () => {
  it('names the mode and the collection it belongs to', () => {
    expect([base, extended, fresh].map((t) => figmaTargetLabel(t, cols))).toEqual(['Nova · Brand', 'Nova · Brand · Android', 'Web promo (new) · Brand']);
    expect(targetModeName(fresh)).toBe('Web promo');
    expect(figmaTargetLabel(base, [])).toBe('Nova · Unknown collection');
  });
  it('summarises every target kind', () => {
    expect(targetSummary(base, cols)).toBe('Mode "Nova" in Brand');
    expect(targetSummary(extended, cols)).toBe('Mode "Nova" in Brand · Android');
    expect(targetSummary(fresh, cols)).toBe('New mode "Web promo" in Brand, compared with "Acme"');
  });
});

describe('modeTargetOf', () => {
  it('reads through the extension, and a new mode from the baseline mode', () => {
    expect(modeTargetOf(extended)).toEqual({ collectionId: BRAND_ID, modeId: '1:1', extensionCollectionId: ANDROID_EXT_ID });
    expect(modeTargetKey(modeTargetOf(extended))).toBe(`${BRAND_ID}|1:1|${ANDROID_EXT_ID}`);
    expect(modeTargetOf(base)).toEqual({ collectionId: BRAND_ID, modeId: '1:1' });
    expect(modeTargetOf(fresh)).toEqual({ collectionId: BRAND_ID, modeId: '1:0' });
  });
});
