// Shape drawables (`<shape>` with solid / corners / stroke) and selectors of shapes → property drafts.
import type { SpecState } from '../../../shared/spec';
import type { XmlElement } from '../../tokens/xml';
import { drawableRoot, resolveColor, resolveDimension, selectorItemState, type AndroidCtx, type Resolved } from './androidResources';
import type { PropDraft } from './props';

const MAX_DEPTH = 3;

function fromResolved(base: Omit<PropDraft, 'value' | 'tokenRef'>, r: Resolved): PropDraft {
  return { ...base, ...(r.value ? { value: r.value } : {}), ...(r.tokenRef ? { tokenRef: r.tokenRef } : {}) };
}

function shapeDrafts(shape: XmlElement, file: string, state: SpecState, ctx: AndroidCtx): PropDraft[] {
  const out: PropDraft[] = [];
  const st = state === 'default' ? {} : { state };
  for (const child of shape.children) {
    const a = child.attrs;
    const base = { file, line: child.line, ...st };
    if (child.name === 'solid' && a['android:color']) {
      out.push(fromResolved({ ...base, field: 'background', raw: a['android:color'] }, resolveColor(a['android:color'], ctx)));
    } else if (child.name === 'corners' && a['android:radius']) {
      out.push(fromResolved({ ...base, field: 'radius', raw: a['android:radius'] }, resolveDimension(a['android:radius'], ctx)));
    } else if (child.name === 'stroke') {
      if (a['android:width']) out.push(fromResolved({ ...base, field: 'border-width', raw: a['android:width'] }, resolveDimension(a['android:width'], ctx)));
      if (a['android:color']) out.push(fromResolved({ ...base, field: 'border-color', raw: a['android:color'] }, resolveColor(a['android:color'], ctx)));
    }
  }
  return out;
}

function itemDrafts(item: XmlElement, file: string, state: SpecState, ctx: AndroidCtx, depth: number): PropDraft[] {
  const inline = item.children.find((c) => c.name === 'shape');
  if (inline) return shapeDrafts(inline, file, state, ctx);
  const ref = item.attrs['android:drawable'];
  return ref ? drawableDrafts(ref, ctx, state, depth + 1) : [];
}

function selectorDrafts(root: XmlElement, file: string, ctx: AndroidCtx, depth: number): PropDraft[] {
  const seen = new Set<SpecState>();
  const out: PropDraft[] = [];
  for (const item of root.children.filter((c) => c.name === 'item')) {
    const state = selectorItemState(item.attrs);
    if (!state || seen.has(state)) continue;
    seen.add(state);
    out.push(...itemDrafts(item, file, state, ctx, depth));
  }
  return out;
}

/** Drafts for `@drawable/x` when it is a shape or a selector of shapes; [] otherwise. */
export function drawableDrafts(raw: string, ctx: AndroidCtx, state: SpecState = 'default', depth = 0): PropDraft[] {
  if (depth > MAX_DEPTH) return [];
  const found = drawableRoot(raw, ctx);
  if (!found) return [];
  if (found.root.name === 'shape') return shapeDrafts(found.root, found.file.path, state, ctx);
  if (found.root.name === 'selector' && state === 'default') return selectorDrafts(found.root, found.file.path, ctx, depth);
  return [];
}
