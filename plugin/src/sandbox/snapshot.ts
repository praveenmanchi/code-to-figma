// Turns the rendered component into pictures that need no styles, scripts or fonts of their own: SVG with resolved styles.
import { SNAPSHOT_PARTS } from '../core/webrender/types';
import type { Snapshot, SnapshotPart } from '../core/webrender/types';
import { partRules } from './partRules';
import type { PartRule } from './partRules';

const MAX_ELEMENTS = 400;
/** Taken over from the parent when left out, so they are always written. */
const INHERITED = new Set([
  'color', 'font-family', 'font-size', 'font-style', 'font-weight', 'font-stretch', 'font-variant', 'font-feature-settings', 'line-height', 'letter-spacing', 'word-spacing',
  'text-align', 'text-indent', 'text-transform', 'text-shadow', 'white-space', 'white-space-collapse', 'text-wrap-mode', 'visibility', 'direction', 'list-style-type', 'list-style-position',
  'fill', 'fill-opacity', 'fill-rule', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray', 'stroke-opacity', '-webkit-text-fill-color', '-webkit-font-smoothing', 'word-break', 'overflow-wrap', 'tab-size', 'border-collapse', 'border-spacing', 'text-anchor', 'writing-mode',
]);
/** What they are without a style sheet depends on the text colour, the text size or the place, so "same as without styles" says nothing about them. */
const RELATIVE = new Set([
  'width', 'height', 'min-width', 'min-height', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left', 'transform-origin',
  'border-top-color', 'border-right-color', 'border-bottom-color', 'border-left-color', 'outline-color', 'text-decoration-color', 'column-rule-color', 'text-emphasis-color',
  'border-top-width', 'border-right-width', 'border-bottom-width', 'border-left-width', 'outline-width', 'column-rule-width']);
const SKIPPED = /^(transition|animation|cursor|pointer-events|will-change|perspective-origin|inline-size|block-size|min-inline|min-block|max-inline|max-block|padding-inline|padding-block|margin-inline|margin-block|border-inline|border-block|border-start|border-end|inset-inline|inset-block)/;

type Styles = ReadonlyMap<string, string>;

const FILL = '-webkit-text-fill-color';

function stylesOf(el: Element, pseudo?: string): Styles {
  const computed = getComputedStyle(el, pseudo);
  const styles = Array.from(computed).filter((name) => !name.startsWith('--') && !SKIPPED.test(name)).map((name) => [name, computed.getPropertyValue(name)] as const);
  // Written as a colour, it would also cover placeholders and list markers.
  return new Map(styles.map(([name, value]) => [name, name === FILL && value === computed.color ? 'currentcolor' : value]));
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
  readonly placeholder?: Styles;
  readonly marker?: Styles;
  /** Rules for the parts of sliders and progress bars, which have no computed styles. */
  readonly parts: readonly PartRule[];
}

const TEXT_ONLY = new Set(['color', 'opacity', FILL, 'font-family', 'font-size', 'font-style', 'font-weight', 'letter-spacing', 'text-transform']);
const textStyles = (el: Element, pseudo: string): Styles => new Map([...stylesOf(el, pseudo)].filter(([name]) => TEXT_ONLY.has(name)));

/** A native control stays native as long as nobody gave it a border or background. */
const NATIVE = 'button, input, select, textarea, progress, meter';
const isBoxPaint = (name: string): boolean => /^(border-(top|right|bottom|left)-(color|style|width)|background-color)$/.test(name);

function ownStyles(source: Element, base: Styles): Styles {
  const all = stylesOf(source);
  const untouched = source.matches(NATIVE) && [...all].every(([name, value]) => !isBoxPaint(name) || base.get(name) === value);
  return new Map([...all].filter(([name, value]) => !(untouched && isBoxPaint(name)) && (INHERITED.has(name) || RELATIVE.has(name) || base.get(name) !== value)));
}

function pseudoStyles(el: Element, pseudo: '::before' | '::after'): Styles | undefined {
  const { content, display } = getComputedStyle(el, pseudo);
  return content === 'none' || content === 'normal' || content === '' || display === 'none' ? undefined : stylesOf(el, pseudo);
}

function measure(elements: readonly Element[]): Measured[] {
  const baseline = createBaseline();
  return elements.map((source) => {
    const own = ownStyles(source, baseline(source));
    return {
      source, own, before: pseudoStyles(source, '::before'), after: pseudoStyles(source, '::after'),
      ...(source.matches('[placeholder]') ? { placeholder: textStyles(source, '::placeholder') } : {}),
      ...(own.get('display') === 'list-item' || source.localName === 'li' ? { marker: textStyles(source, '::marker') } : {}),
      parts: partRules(source),
    };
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
  else if (from instanceof HTMLOptionElement) to.toggleAttribute('selected', from.selected);
}

function markup(root: Element, measured: readonly Measured[], part: SnapshotPart): string {
  const copy = root.cloneNode(true) as Element;
  const copies = [copy, ...copy.querySelectorAll('*')];
  const rules: string[] = [];
  measured.forEach(({ source, own, before, after, placeholder, marker, parts }, i) => {
    const el = copies[i];
    Array.from(el.attributes).filter((a) => a.name === 'class' || a.name === 'id' || a.name.startsWith('on')).forEach((a) => {
      // Gradients and masks are referred to by id.
      if (a.name !== 'id' || !source.closest('svg')) el.removeAttribute(a.name);
    });
    copyValue(source, el);
    const isIcon = source.matches(ICONS);
    el.setAttribute('style', text(own, layer(part, isIcon, i === 0)));
    // The outline of the component goes around the component only.
    const changes = layer(part, isIcon, false);
    ([['before', before], ['after', after], ['placeholder', placeholder], ['marker', marker]] as const).forEach(([name, styles]) => {
      if (!styles) return;
      el.setAttribute('data-c2f', String(i));
      rules.push(`[data-c2f="${i}"]::${name}{${text(styles, changes)}}`);
    });
    parts.forEach((p) => {
      el.setAttribute('data-c2f', String(i));
      rules.push(`[data-c2f="${i}"]{${p.variables}}[data-c2f="${i}"]${p.pseudo}{${p.style}${changes.map(([name, value]) => `;${name}:${value} !important`).join('')}}`);
    });
  });
  copy.querySelectorAll('script, style, link, iframe, object, embed').forEach((el) => el.remove());
  const style = rules.length > 0 ? `<style>${rules.join('').replace(/&/g, '&amp;').replace(/</g, '&lt;')}</style>` : '';
  return style + new XMLSerializer().serializeToString(copy);
}

const PAD = 24;
const attribute = (value: string): string => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** Without a size of its own the frame cannot lay anything out, so the component is not to blame. */
export const NO_ROOM = 'Figma gave the preview no room. Close the plugin and open it again.';

/** Everything has to be laid out when this is called. */
export function takeSnapshot(root: Element, box: Element): Pick<Snapshot, 'width' | 'height' | 'pad' | 'images'> {
  const elements = [root, ...root.querySelectorAll('*')];
  if (elements.length > MAX_ELEMENTS) throw new Error(`It has more than ${MAX_ELEMENTS} elements.`);
  const { width, height, left, top } = root.getBoundingClientRect();
  const page = box.getBoundingClientRect();
  if (width < 1 || height < 1) throw new Error(window.innerWidth === 0 ? NO_ROOM : 'It rendered nothing that can be seen.');
  const measured = measure(elements);
  const line = text(new Map([...stylesOf(box)].filter(([name]) => INHERITED.has(name))), []);
  const [w, h] = [Math.ceil(width) + 2 * PAD, Math.ceil(height) + 2 * PAD];
  const image = (part: SnapshotPart): string => {
    // Same line as in the frame, moved so that the component itself starts at the edge: its margins are not part of it.
    // "contain" makes elements with a fixed position count from here, as they did from the edge of the frame.
    const at = `contain:layout;position:absolute;left:${PAD - (left - page.left)}px;top:${PAD - (top - page.top)}px;width:${Math.ceil(page.width)}px`;
    const body = `<div xmlns="http://www.w3.org/1999/xhtml" style="${attribute(`${line};${at}`)}">${markup(root, measured, part)}</div>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><foreignObject width="${w}" height="${h}">${body}</foreignObject></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  };
  return { width, height, pad: PAD, images: Object.fromEntries(SNAPSHOT_PARTS.map((p) => [p, image(p)])) as Snapshot['images'] };
}
