// Turns the rendered component into pictures that need no styles, scripts or fonts of their own: SVG with resolved styles.
import { SNAPSHOT_PARTS } from '../core/webrender/types';
import type { Snapshot, SnapshotPart } from '../core/webrender/types';

const MAX_ELEMENTS = 400;
/** Taken over from the parent when left out, so they are always written. */
const INHERITED = new Set([
  'color', 'font-family', 'font-size', 'font-style', 'font-weight', 'font-stretch', 'font-variant', 'font-feature-settings', 'line-height', 'letter-spacing', 'word-spacing',
  'text-align', 'text-indent', 'text-transform', 'text-shadow', 'white-space', 'white-space-collapse', 'text-wrap-mode', 'visibility', 'direction', 'list-style-type', 'list-style-position',
  'fill', 'fill-opacity', 'fill-rule', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray', 'stroke-opacity', '-webkit-text-fill-color', '-webkit-font-smoothing', 'word-break', 'overflow-wrap', 'tab-size', 'border-collapse', 'border-spacing', 'text-anchor', 'writing-mode',
]);
/** Zero only as long as there is no line style, so "same as without styles" says nothing about them. */
const LINE_WIDTHS = new Set(['border-top-width', 'border-right-width', 'border-bottom-width', 'border-left-width', 'outline-width', 'column-rule-width']);
const SKIPPED = /^(transition|animation|cursor|pointer-events|will-change|perspective-origin|inline-size|block-size|min-inline|min-block|max-inline|max-block|padding-inline|padding-block|margin-inline|margin-block|border-inline|border-block|border-start|border-end|inset-inline|inset-block)/;

type Styles = ReadonlyMap<string, string>;

function stylesOf(el: Element, pseudo?: string): Styles {
  const computed = getComputedStyle(el, pseudo);
  return new Map(Array.from(computed).filter((name) => !name.startsWith('--') && !SKIPPED.test(name)).map((name) => [name, computed.getPropertyValue(name)]));
}

/** What a browser gives an element without any style sheet. */
function createBaseline(): (el: Element) => Styles {
  const host = document.body.appendChild(document.createElement('div'));
  host.style.cssText = 'all: initial; position: absolute;';
  const shadow = host.attachShadow({ mode: 'open' });
  const known = new Map<string, Styles>();
  return (el) => {
    const key = `${el.namespaceURI} ${el.localName} ${el.getAttribute('type') ?? ''}`;
    const found = known.get(key);
    if (found) return found;
    const plain = document.createElementNS(el.namespaceURI, el.localName);
    if (el.hasAttribute('type')) plain.setAttribute('type', el.getAttribute('type') ?? '');
    shadow.appendChild(plain);
    const styles = stylesOf(plain);
    known.set(key, styles);
    return styles;
  };
}

const EDGES = ['top', 'right', 'bottom', 'left'];
const NO_BORDER = EDGES.map((e) => [`border-${e}-color`, 'transparent'] as const);
const NO_FILL = [['background-color', 'transparent'], ['background-image', 'none'], ['box-shadow', 'none'], ['backdrop-filter', 'none']] as const;
const NO_TEXT = [['color', 'transparent'], ['-webkit-text-fill-color', 'transparent'], ['text-shadow', 'none'], ['text-decoration-color', 'transparent']] as const;
const NO_ICON = [['visibility', 'hidden']] as const;

/** Changes that leave only one layer. They never change the layout. */
function layer(part: SnapshotPart, isIcon: boolean, isRoot: boolean): readonly (readonly [string, string])[] {
  switch (part) {
    case 'all': return [];
    case 'shape': return [...NO_TEXT, ...NO_BORDER, ...(isIcon ? NO_ICON : [])];
    case 'border': return [...NO_TEXT, ...NO_FILL, ...(isIcon ? NO_ICON : [])];
    case 'text': return [...NO_FILL, ...NO_BORDER];
    case 'outline': return [
      ...NO_FILL, ...NO_BORDER, ['color', '#000'], ['-webkit-text-fill-color', '#000'], ['opacity', '1'],
      ...(isRoot ? ([['outline', '1px solid #000'], ['outline-offset', '-1px']] as const) : []),
    ];
  }
}

const ICONS = 'svg, svg *, img, video, canvas, picture';

interface Measured {
  readonly source: Element;
  readonly own: Styles;
  readonly before?: Styles;
  readonly after?: Styles;
}

function pseudoStyles(el: Element, pseudo: '::before' | '::after'): Styles | undefined {
  const { content, display } = getComputedStyle(el, pseudo);
  return content === 'none' || content === 'normal' || content === '' || display === 'none' ? undefined : stylesOf(el, pseudo);
}

function measure(elements: readonly Element[]): Measured[] {
  const baseline = createBaseline();
  return elements.map((source) => {
    const base = baseline(source);
    const own = new Map([...stylesOf(source)].filter(([name, value]) => INHERITED.has(name) || LINE_WIDTHS.has(name) || base.get(name) !== value));
    return { source, own, before: pseudoStyles(source, '::before'), after: pseudoStyles(source, '::after') };
  });
}

const text = (styles: Styles, changes: readonly (readonly [string, string])[]): string =>
  [...new Map([...styles, ...changes])].map(([name, value]) => `${name}:${value}`).join(';');

/** What was typed or chosen is not part of the markup. */
function copyValue(from: Element, to: Element): void {
  if (from instanceof HTMLInputElement) {
    to.setAttribute('value', from.value);
    to.toggleAttribute('checked', from.checked);
  } else if (from instanceof HTMLTextAreaElement) to.textContent = from.value;
}

function markup(root: Element, measured: readonly Measured[], part: SnapshotPart): string {
  const copy = root.cloneNode(true) as Element;
  const copies = [copy, ...copy.querySelectorAll('*')];
  const rules: string[] = [];
  measured.forEach(({ source, own, before, after }, i) => {
    const el = copies[i];
    Array.from(el.attributes).filter((a) => a.name === 'class' || a.name === 'id' || a.name.startsWith('on')).forEach((a) => {
      // Gradients and masks are referred to by id.
      if (a.name !== 'id' || !source.closest('svg')) el.removeAttribute(a.name);
    });
    copyValue(source, el);
    const changes = layer(part, source.matches(ICONS), i === 0);
    el.setAttribute('style', text(own, changes));
    ([['before', before], ['after', after]] as const).forEach(([name, styles]) => {
      if (!styles) return;
      el.setAttribute('data-c2f', String(i));
      rules.push(`[data-c2f="${i}"]::${name}{${text(styles, changes)}}`);
    });
  });
  copy.querySelectorAll('script, style, link, iframe, object, embed').forEach((el) => el.remove());
  const style = rules.length > 0 ? `<style>${rules.join('').replace(/&/g, '&amp;').replace(/</g, '&lt;')}</style>` : '';
  return style + new XMLSerializer().serializeToString(copy);
}

const PAD = 24;
const attribute = (value: string): string => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** Everything has to be laid out when this is called. */
export function takeSnapshot(root: Element, box: Element): Pick<Snapshot, 'width' | 'height' | 'pad' | 'images'> {
  const elements = [root, ...root.querySelectorAll('*')];
  if (elements.length > MAX_ELEMENTS) throw new Error(`It has more than ${MAX_ELEMENTS} elements.`);
  const { width, height, left, top } = root.getBoundingClientRect();
  const page = box.getBoundingClientRect();
  if (width < 1 || height < 1) throw new Error('It rendered nothing that can be seen.');
  const measured = measure(elements);
  const line = text(new Map([...stylesOf(box)].filter(([name]) => INHERITED.has(name))), []);
  const [w, h] = [Math.ceil(width) + 2 * PAD, Math.ceil(height) + 2 * PAD];
  const image = (part: SnapshotPart): string => {
    // Same line as in the frame, moved so that the component itself starts at the edge: its margins are not part of it.
    const at = `position:absolute;left:${PAD - (left - page.left)}px;top:${PAD - (top - page.top)}px;width:${Math.ceil(page.width)}px`;
    const body = `<div xmlns="http://www.w3.org/1999/xhtml" style="${attribute(`${line};${at}`)}">${markup(root, measured, part)}</div>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><foreignObject width="${w}" height="${h}">${body}</foreignObject></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  };
  return { width, height, pad: PAD, images: Object.fromEntries(SNAPSHOT_PARTS.map((p) => [p, image(p)])) as Snapshot['images'] };
}
