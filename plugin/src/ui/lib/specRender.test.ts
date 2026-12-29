import { afterEach, describe, expect, it, vi } from 'vitest';
import type { FigmaSpecProp, SpecProp, SpecValue } from '../../shared/spec';
import { fontStack, renderSpec, specBox, SPEC_BOX_DEFAULTS, type SpecBox } from './specRender';

const color = (r: number, g: number, b: number, a = 1): SpecValue => ({ type: 'color', r, g, b, a });
const num = (value: number, unit: 'px' | 'pt' | 'rem' | '%' | 'none' = 'px'): SpecValue => ({ type: 'number', value, unit });
const str = (value: string): SpecValue => ({ type: 'string', value });
function cp(field: SpecProp['field'], value: SpecValue | undefined, state: SpecProp['state'] = 'default'): SpecProp {
  return { field, state, raw: 'r', file: 'f', line: 1, confidence: 1, ...(value ? { value } : {}) };
}
function fp(field: FigmaSpecProp['field'], value: SpecValue, state: FigmaSpecProp['state'] = 'default'): FigmaSpecProp {
  return { field, state, value, nodePath: 'B', nodeId: '1:1' };
}

describe('specBox', () => {
  it('uses defaults and estimates the width from the label', () => {
    const box = specBox([], 'default');
    expect(box).toEqual({
      width: Math.ceil(5 * 16 * 0.6 + 32), height: 44, radius: SPEC_BOX_DEFAULTS.radius, borderWidth: 0, paddingX: 16,
      fontFamily: SPEC_BOX_DEFAULTS.fontFamily, fontSize: 16, fontWeight: 500, opacity: 1, label: 'Label',
    });
    expect('background' in box).toBe(false);
  });

  it('reads values with state fallback to default', () => {
    const props = [
      cp('background', color(0, 0.4, 1)),
      cp('background', color(0, 0.2, 0.5), 'pressed'),
      cp('foreground', color(1, 1, 1)),
      cp('border-color', color(0, 0, 0, 0.5)),
      cp('border-width', num(1)),
      cp('radius', num(0.75, 'rem')),
      cp('height', num(48, 'pt')),
      cp('padding-x', num(20)),
      cp('font-size', num(14)),
      cp('font-weight', str('semibold')),
      cp('font-family', str('Inter')),
      cp('opacity', num(50, '%'), 'pressed'),
      cp('width', undefined),
    ];
    const box = specBox(props, 'pressed', { label: 'Continue' });
    expect(box).toMatchObject({
      background: 'rgba(0, 51, 128, 1)', foreground: 'rgba(255, 255, 255, 1)', borderColor: 'rgba(0, 0, 0, 0.5)',
      borderWidth: 1, radius: 12, height: 48, paddingX: 20, fontSize: 14, fontWeight: 600, fontFamily: 'Inter', opacity: 0.5,
      label: 'Continue', width: Math.ceil(8 * 14 * 0.6 + 40),
    });
  });

  it('is as tall as its label and padding when it has no height of its own', () => {
    const padded = [cp('padding-y', num(24)), cp('font-size', num(16))];
    expect(specBox(padded, 'default')).toMatchObject({ height: 68, paddingY: 24 });
    expect(specBox([...padded, cp('line-height', num(24))], 'default').height).toBe(72);
    expect(specBox([...padded, cp('min-height', num(90))], 'default').height).toBe(90);
    expect(specBox([...padded, cp('height', num(40))], 'default').height).toBe(40);
  });

  it('accepts Figma props, explicit width, min-height and numeric strings', () => {
    const box = specBox(
      [fp('width', num(120)), fp('min-height', num(36)), fp('font-weight', str('700')), fp('opacity', num(2, 'none')), fp('font-family', str('  ')), fp('radius', str('x'))],
      'default',
    );
    expect(box).toMatchObject({ width: 120, height: 36, fontWeight: 700, opacity: 1, fontFamily: SPEC_BOX_DEFAULTS.fontFamily, radius: 8 });
    expect(specBox([fp('font-weight', num(300, 'none')), fp('background', num(1))], 'default')).toMatchObject({ fontWeight: 300 });
    expect(specBox([fp('background', num(1))], 'default').background).toBeUndefined();
  });
});

interface Recorder {
  readonly calls: string[];
  readonly ctx: Record<string, unknown>;
}

function fakeContext(): Recorder {
  const calls: string[] = [];
  const record = (name: string) => (...args: unknown[]) => {
    calls.push(`${name}(${args.join(',')})`);
  };
  const ctx: Record<string, unknown> = {
    setTransform: record('setTransform'), beginPath: record('beginPath'), moveTo: record('moveTo'), arcTo: record('arcTo'),
    closePath: record('closePath'), fill: record('fill'), stroke: record('stroke'), fillText: record('fillText'),
    getImageData: (_x: number, _y: number, w: number, h: number) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }),
  };
  return { calls, ctx };
}

const box: SpecBox = {
  width: 100, height: 40, radius: 8, background: '#0066ff', foreground: '#ffffff', borderColor: '#000', borderWidth: 2,
  paddingX: 16, fontFamily: 'Inter', fontSize: 16, fontWeight: 600, opacity: 0.8, label: 'Go',
};

describe('fontStack', () => {
  const FALLBACKS = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

  it('puts the quoted spec family first, then sans-serif system fallbacks', () => {
    expect(fontStack('SF Pro')).toBe(`"SF Pro", ${FALLBACKS}`);
    expect(fontStack('Inter')).toBe(`"Inter", ${FALLBACKS}`);
    expect(fontStack('SF Pro').endsWith('sans-serif')).toBe(true);
  });

  it('does not repeat a family already in the fallbacks', () => {
    expect(fontStack('Roboto')).toBe('"Roboto", -apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", Arial, sans-serif');
  });

  it('keeps existing stacks, quotes and generic keywords', () => {
    expect(fontStack(SPEC_BOX_DEFAULTS.fontFamily)).toBe(`system-ui, ${FALLBACKS}`);
    expect(fontStack("'Open Sans', serif")).toBe(`'Open Sans', serif, ${FALLBACKS}`);
    expect(fontStack('Bad"Name')).toBe(`"BadName", ${FALLBACKS}`);
  });
});

describe('renderSpec', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('draws with a DOM canvas and returns PNG bytes and pixels', async () => {
    vi.stubGlobal('OffscreenCanvas', undefined);
    const rec = fakeContext();
    const canvas = {
      width: 0, height: 0,
      getContext: vi.fn(() => rec.ctx),
      toBlob: (cb: (b: Blob | null) => void) => cb(new Blob([new Uint8Array([137, 80, 78, 71])])),
    };
    vi.spyOn(document, 'createElement').mockReturnValue(canvas as unknown as HTMLCanvasElement);
    const out = await renderSpec(box);
    expect(out.width).toBe(200);
    expect(out.height).toBe(80);
    expect(canvas.width).toBe(200);
    expect([...out.png]).toEqual([137, 80, 78, 71]);
    expect(out.image.width).toBe(200);
    expect(rec.calls[0]).toBe('setTransform(2,0,0,2,0,0)');
    expect(rec.calls).toContain('moveTo(8,1)');
    expect(rec.calls).toContain('fill()');
    expect(rec.calls).toContain('stroke()');
    expect(rec.calls).toContain('fillText(Go,50,20)');
    expect(rec.ctx.font).toBe('600 16px "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif');
    expect(rec.ctx.globalAlpha).toBe(0.8);
    expect(rec.ctx.lineWidth).toBe(2);
    expect(rec.ctx.textAlign).toBe('center');
  });

  it('skips fill and stroke when there is no background or border, and defaults text colour', async () => {
    vi.stubGlobal('OffscreenCanvas', undefined);
    const rec = fakeContext();
    const canvas = { width: 0, height: 0, getContext: () => rec.ctx, toBlob: (cb: (b: Blob | null) => void) => cb(new Blob([])) };
    vi.spyOn(document, 'createElement').mockReturnValue(canvas as unknown as HTMLCanvasElement);
    const plain: SpecBox = { ...box, background: undefined, borderColor: undefined, foreground: undefined, radius: 100 };
    await renderSpec(plain, 1);
    expect(rec.calls).not.toContain('fill()');
    expect(rec.calls).not.toContain('stroke()');
    expect(rec.ctx.fillStyle).toBe('#000000');
    expect(rec.calls).toContain('moveTo(20,0)');
  });

  it('rejects when PNG encoding fails or 2D is unavailable', async () => {
    vi.stubGlobal('OffscreenCanvas', undefined);
    const rec = fakeContext();
    const failing = { width: 0, height: 0, getContext: () => rec.ctx, toBlob: (cb: (b: Blob | null) => void) => cb(null) };
    vi.spyOn(document, 'createElement').mockReturnValueOnce(failing as unknown as HTMLCanvasElement);
    await expect(renderSpec(box)).rejects.toThrow(/PNG/);
    const no2d = { width: 0, height: 0, getContext: () => null, toBlob: () => undefined };
    vi.spyOn(document, 'createElement').mockReturnValueOnce(no2d as unknown as HTMLCanvasElement);
    await expect(renderSpec(box)).rejects.toThrow(/Canvas 2D/);
  });

  it('prefers OffscreenCanvas when available', async () => {
    const rec = fakeContext();
    const created: Array<[number, number]> = [];
    class FakeOffscreen {
      constructor(w: number, h: number) {
        created.push([w, h]);
      }
      getContext(): unknown {
        return rec.ctx;
      }
      convertToBlob(opts: { type: string }): Promise<Blob> {
        return Promise.resolve(new Blob([new Uint8Array([opts.type.length])]));
      }
    }
    vi.stubGlobal('OffscreenCanvas', FakeOffscreen);
    const out = await renderSpec(box, 3);
    expect(created).toEqual([[300, 120]]);
    expect([...out.png]).toEqual(['image/png'.length]);
  });

  it('throws when OffscreenCanvas has no 2D context, and on an invalid scale', async () => {
    class NoCtx {
      getContext(): null {
        return null;
      }
    }
    vi.stubGlobal('OffscreenCanvas', NoCtx);
    await expect(renderSpec(box)).rejects.toThrow(/Canvas 2D/);
    await expect(renderSpec(box, 0)).rejects.toThrow(/scale/);
    await expect(renderSpec(box, Number.NaN)).rejects.toThrow(/scale/);
  });
});
