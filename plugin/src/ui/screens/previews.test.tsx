// The preview layouts, and the previews in the update dialog.
import { fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { beforeAll, describe, expect, it } from 'vitest';
import type { FigmaSpecProp, SpecProp } from '../../shared/spec';
import { demoInput } from '../testing/demoView';
import type { ModeColumn, VariablesView } from '../workflow/types';
import { matchStatus } from '../lib/matchStatus';
import { changePreviews } from '../workflow/variables/changes';
import { matchAll } from '../workflow/variables/edits';
import { buildView } from '../workflow/variables/rows';
import type { ViewInput } from '../workflow/variables/rows';
import { ChangePreviewList, NoLayerNote } from './ChangePreview';
import { ByPart, Layered, SideBySide } from './PreviewLayouts';

let input: ViewInput;
let view: VariablesView;
beforeAll(async () => {
  input = await demoInput();
  view = buildView(input)!;
});

const show = (edits: ViewInput['edits'], variantId?: string) => buildView({ ...input, edits, ...(variantId ? { variantId } : {}) });
const allEdits = () => matchAll({}, view, input.catalog, show);
const active = (): ModeColumn => view.columns.find((c) => c.modeName === 'Android')!;

describe('SideBySide', () => {
  it('shows Figma and code of every mode and names what differs', () => {
    render(<SideBySide columns={view.columns} rows={view.rows} size="L" />);
    const modes = screen.getAllByRole('region');
    expect(modes.map((m) => m.getAttribute('aria-label'))).toEqual(view.columns.map((c) => c.modeName));
    modes.forEach((m) => expect(within(m).getAllByRole('figure')).toHaveLength(2));
    expect(within(screen.getByRole('region', { name: 'Android' })).getByText(/^Differs: .*Background/)).toBeInTheDocument();
    expect(within(screen.getByRole('region', { name: 'Web' })).getByText(/^Differs: Pressed/i)).toBeInTheDocument();
  });
});

describe('Layered', () => {
  const layers = () => screen.getByRole('img').getAttribute('aria-label');
  it('starts with Figma and the code of the chosen mode, and follows the mode', () => {
    const { rerender } = render(<Layered columns={view.columns} active={active()} size="L" />);
    expect(layers()).toBe('On top of each other: Figma, Android mode, Android code');
    rerender(<Layered columns={view.columns} active={view.columns[0]} size="L" />);
    expect(layers()).toBe('On top of each other: Figma, iOS mode, iOS code');
  });
  it('follows the mode after a layer was switched, and keeps the other layers', () => {
    const { rerender } = render(<Layered columns={view.columns} active={active()} size="L" />);
    fireEvent.click(screen.getByRole('checkbox', { name: 'Show Web code' }));
    rerender(<Layered columns={view.columns} active={view.columns[0]} size="L" />);
    expect(layers()).toBe('On top of each other: Figma, iOS mode, iOS code, Web code');
  });
  it('switches layers on and off', () => {
    render(<Layered columns={view.columns} active={active()} size="S" />);
    fireEvent.click(screen.getByRole('checkbox', { name: 'Show iOS code' }));
    expect(layers()).toContain('iOS code, Android code');
    screen.getAllByRole('checkbox', { name: /^Show/, checked: true }).forEach((c) => fireEvent.click(c));
    expect(layers()).toBe('No layer is shown');
  });
  it('fades the code only, and draws edges when asked', () => {
    render(<Layered columns={view.columns} active={active()} size="L" />);
    const [figma, code] = [...screen.getByRole('img').children] as HTMLElement[];
    fireEvent.change(screen.getByRole('slider', { name: /Code opacity/ }), { target: { value: '20' } });
    expect([figma.style.opacity, code.style.opacity]).toEqual(['1', '0.2']);
    fireEvent.click(screen.getByRole('checkbox', { name: 'Outlines only' }));
    expect(code.style.opacity).toBe('1');
    expect((code.firstElementChild as HTMLElement).style.backgroundColor).toBe('');
    expect(screen.getByRole('slider')).toBeDisabled();
  });
});

describe('ByPart', () => {
  it('has a row per part, and one for the border only when there is one', () => {
    const { rerender } = render(<ByPart columns={view.columns} active={active()} size="L" />);
    const rows = () => screen.getAllByRole('rowheader').map((r) => r.textContent);
    expect(rows()).toEqual(['Shape', 'Text', 'Spacing']);
    expect(screen.getAllByRole('columnheader')).toHaveLength(view.columns.length + 2);
    // The Android sample names no weight: the drawing borrows Figma's, the text must not claim one.
    expect(screen.getByText('Size 14, weight not set')).toBeInTheDocument();
    expect(active().code.box.fontWeight).toBe(active().figma.box.fontWeight);
    const bordered = { ...active(), code: { ...active().code, box: { ...active().code.box, borderColor: '#000', borderWidth: 1, paddingY: 12 } } };
    rerender(<ByPart columns={[bordered]} active={bordered} size="S" />);
    expect(rows()).toEqual(['Shape', 'Border', 'Text', 'Spacing']);
    expect(screen.getByText(/top and bottom 12/)).toBeInTheDocument();
  });
});

describe('changePreviews', () => {
  it('is empty without edits', () => expect(changePreviews(view, {}, show)).toEqual([]));

  it('shows only the modes that change, and the result equals the code', () => {
    const [first] = changePreviews(view, allEdits(), show);
    expect(first.variant.id).toBe(view.variant.id);
    expect(first.columns.length).toBeGreaterThan(0);
    first.columns.forEach((c) => {
      expect(c.after).not.toEqual(c.before);
      expect(c.after.background).toBe(c.code.background);
      expect(c.differs).toBe(0);
    });
  });

  it('includes other variants that share an edited variable', () => {
    const previews = changePreviews(view, allEdits(), show);
    expect(previews.length).toBeGreaterThan(1);
    expect(new Set(previews.map((p) => p.variant.id)).size).toBe(previews.length);
  });
});

describe('ChangePreviewList', () => {
  function List({ previews }: { previews: ReturnType<typeof changePreviews> }) {
    const [chosen, setChosen] = useState<string>();
    return <ChangePreviewList previews={previews} size="L" chosen={chosen} onChoose={setChosen} />;
  }
  it('switches the variant', () => {
    const previews = changePreviews(view, allEdits(), show);
    render(<List previews={previews} />);
    const select = screen.getByRole('combobox', { name: 'Variant to preview' });
    fireEvent.change(select, { target: { value: previews[1].variant.id } });
    expect(select).toHaveValue(previews[1].variant.id);
    expect(within(screen.getByRole('list', { name: 'Preview of the changes' })).getAllByRole('listitem')).toHaveLength(previews[1].columns.length);
  });
  it('says so when nothing can be seen', () => {
    render(<List previews={[]} />);
    expect(screen.getByText(/cannot be seen in the drawing/)).toBeInTheDocument();
  });
});

const px = (value: number) => ({ type: 'number', value, unit: 'px' }) as const;
const RED = { type: 'color', r: 1, g: 0, b: 0, a: 1 } as const;
const figmaProp = (field: FigmaSpecProp['field'], value: FigmaSpecProp['value'], extra: Partial<FigmaSpecProp> = {}): FigmaSpecProp => ({ field, state: 'default', value, nodePath: 'B', nodeId: '1:1', ...extra });
const codeProp = (field: SpecProp['field'], value: SpecProp['value']): SpecProp => ({ field, state: 'default', value, confidence: 1, raw: '', file: 'a', line: 1 });

/** The sample Button with other values on either side, in every mode. */
function changed(figma: (props: readonly FigmaSpecProp[]) => readonly FigmaSpecProp[], code: (props: readonly SpecProp[]) => readonly SpecProp[] = (p) => p, variants = true): ViewInput {
  return {
    ...input,
    columns: input.columns.map((c) => ({
      ...c,
      spec: { ...c.spec, ...(variants ? {} : { variantProps: [] }), props: figma(c.spec.props) },
      ...(c.component?.spec ? { component: { ...c.component, spec: { ...c.component.spec, ...(variants ? {} : { variantProps: [] }), props: code(c.component.spec.props) } } } : {}),
    })),
  };
}
const editsOf = (from: ViewInput) => {
  const showFrom = (edits: ViewInput['edits'], variantId?: string) => buildView({ ...from, edits, ...(variantId ? { variantId } : {}) });
  const first = showFrom({})!;
  const edits = matchAll({}, first, from.catalog, showFrom);
  return { first, edits, showFrom };
};

describe('a layer that hugs its content', () => {
  const HUG = { hugs: true } as const;
  const layers = [figmaProp('height', px(320), HUG), figmaProp('width', px(91), HUG), figmaProp('padding-y', px(12)), figmaProp('padding-x', px(16)), figmaProp('font-size', px(16))];

  it('is drawn as it was measured, whatever is inside', () => {
    const { figma } = buildView(changed(() => layers, () => [], false))!.columns[0];
    expect([figma.box.height, figma.box.width, figma.unset.has('height')]).toEqual([320, 91, false]);
  });
  it('grows with an edited padding', () => {
    const { first, edits, showFrom } = editsOf(changed(() => layers, () => [codeProp('padding-y', px(20)), codeProp('padding-x', px(18))], false));
    expect(first.columns[0].figma.box.height).toBe(320);
    const { figma, code } = showFrom(edits)!.columns[0];
    expect([figma.box.height, figma.box.width]).toEqual([336, 95]);
    expect([code.box.height, code.box.width]).toEqual([336, 95]);
  });
});

describe('sizes worked out from the content', () => {
  const HUG = { hugs: true } as const;
  const text = [figmaProp('font-size', px(14)), figmaProp('line-height', px(20))];
  const heights = (figma: readonly FigmaSpecProp[], code: readonly SpecProp[]) => {
    const from = changed(() => figma, () => code, false);
    const { first, edits, showFrom } = editsOf(from);
    const after = showFrom(edits)!.columns[0];
    return { before: first.columns[0].figma.box.height, code: first.columns[0].code.box.height, after: after.figma.box.height, column: after };
  };
  it('takes a least height as a floor, not as something to add', () => {
    const icon = [...text, figmaProp('height', px(48), HUG), figmaProp('padding-y', px(12)), figmaProp('min-height', px(40))];
    expect(heights(icon, [codeProp('min-height', px(48)), codeProp('padding-y', px(12))])).toMatchObject({ before: 48, code: 48, after: 48 });
    expect(heights([...text, figmaProp('height', px(40)), figmaProp('min-height', px(32))], [codeProp('min-height', px(44))])).toMatchObject({ before: 40, code: 44, after: 44 });
    const held = [...text, figmaProp('height', px(44), HUG), figmaProp('padding-y', px(8)), figmaProp('min-height', px(44))];
    expect(heights(held, [codeProp('min-height', px(40)), codeProp('padding-y', px(8))])).toMatchObject({ before: 44, code: 40, after: 40 });
  });
  it('uses the line height of Figma, scaled to the font size of the code', () => {
    const button = [...text, figmaProp('height', px(40), HUG), figmaProp('padding-y', px(10))];
    expect(heights(button, [codeProp('font-size', px(14)), codeProp('padding-y', px(10))]).code).toBe(40);
    expect(heights(button, [codeProp('font-size', px(28)), codeProp('padding-y', px(10))]).code).toBe(60);
  });
  it('does not count padding of an inner layer twice, and says that the update will', () => {
    const nested = heights([...text, figmaProp('height', px(40), HUG), figmaProp('padding-y', px(0))], [codeProp('font-size', px(14)), codeProp('padding-y', px(10))]);
    expect(nested).toMatchObject({ before: 40, code: 40, after: 60 });
    expect(matchStatus({ figma: nested.column.figma.box, code: nested.column.code.box, notInCode: [] }, 'after').text).toBe('Values match, but the height may differ');
  });
  it('names a fixed height that the code does not have', () => {
    const { column } = heights([...text, figmaProp('height', px(56)), figmaProp('padding-y', px(12))], [codeProp('font-size', px(14)), codeProp('padding-y', px(12))]);
    expect(column.notInCode).toEqual(['Height']);
  });
});

describe('a state the code does not have', () => {
  it('is named when Figma looks different in it', () => {
    const { variant } = view.variants[0];
    const from = changed((p) => [...p, figmaProp('background', RED, { state: 'pressed', variant })], (p) => p.filter((q) => q.state === 'default'));
    const pressed = buildView(from)!.variants.find((v) => v.state === 'pressed')!;
    expect(buildView({ ...from, variantId: pressed.id })!.columns[0].notInCode).toContain('Pressed background');
  });
});

describe('a property without a Figma layer', () => {
  const bordered = () => changed((p) => p, (p) => [...p, codeProp('border-color', RED), codeProp('border-width', px(3))]);
  it('is not drawn as if the update would show it', () => {
    const { first, edits, showFrom } = editsOf(bordered());
    const [preview] = changePreviews(first, edits, showFrom);
    preview.columns.forEach((c) => {
      expect(c.after.borderColor).toBeUndefined();
      expect(c.code.borderColor).toBe('rgba(255, 0, 0, 1)');
      expect(c.noLayer).toEqual(['Border color', 'Border width']);
    });
    render(<><ChangePreviewList previews={[preview]} size="L" onChoose={() => undefined} /><NoLayerNote edits={Object.values(edits)} /></>);
    expect(screen.queryByText('Will match code')).toBeNull();
    expect(screen.getByText(/^No Figma layer uses .*button\/border/)).toBeInTheDocument();
  });
});

describe('a property the code says nothing about', () => {
  it('changes with a variable it shares', () => {
    const background = input.columns[0].spec.props.find((p) => p.field === 'background' && p.variable)!;
    const from = changed((p) => [...p.filter((q) => q.field !== 'border-color'), { ...background, field: 'border-color' }, figmaProp('border-width', px(1))]);
    const { edits, showFrom } = editsOf(from);
    const android = showFrom(edits)!.columns.find((c) => c.modeName === 'Android')!;
    expect(android.figma.box.background).not.toBe(active().figma.box.background);
    expect(android.figma.box.borderColor).toBe(android.figma.box.background);
  });
  it('is drawn at the size it has in Figma, and named', () => {
    const { figma, code, notInCode } = buildView(changed((p) => p, (p) => p.filter((q) => q.field !== 'height' && q.field !== 'radius')))!.columns[0];
    expect([code.box.height, code.box.radius]).toEqual([figma.box.height, figma.box.radius]);
    expect(notInCode).toEqual(expect.arrayContaining(['Height', 'Corner radius']));
    expect(code.unset.has('radius')).toBe(true);
  });
});
