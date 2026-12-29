// Browsers do not tell the styles of slider thumbs and progress bars, so the rules for them are taken from the style sheets.

export interface PartRule {
  /** e.g. "::-webkit-slider-thumb" */
  readonly pseudo: string;
  readonly style: string;
  /** The custom properties it uses, with their values. */
  readonly variables: string;
}

const PART = /::-webkit-(slider-thumb|slider-runnable-track|progress-bar|progress-value|meter-bar|meter-optimum-value|search-cancel-button|inner-spin-button|outer-spin-button|calendar-picker-indicator)$/;
const HAS_PARTS = 'input, progress, meter';

const splitList = (selector: string): string[] => selector.split(/,(?![^([]*[)\]])/).map((s) => s.trim());
const nested = (selector: string, parent: string): string => (parent === '' ? selector : selector.includes('&') ? selector.replace(/&/g, `:is(${parent})`) : `:is(${parent}) ${selector}`);

interface Found { readonly selector: string; readonly style: CSSStyleDeclaration }

const applies = (rule: CSSRule): boolean => {
  if (rule instanceof CSSMediaRule) return window.matchMedia(rule.conditionText).matches;
  return typeof CSSSupportsRule === 'undefined' || !(rule instanceof CSSSupportsRule) || CSS.supports(rule.conditionText);
};

function flatten(rules: CSSRuleList, parent: string): Found[] {
  return Array.from(rules).flatMap((rule): Found[] => {
    const inner = (rule as { cssRules?: CSSRuleList }).cssRules;
    if (rule instanceof CSSStyleRule) {
      const selector = splitList(rule.selectorText).map((s) => nested(s, parent)).join(', ');
      return [{ selector, style: rule.style }, ...(inner ? flatten(inner, selector) : [])];
    }
    // Declarations directly inside a nested "@media" belong to the rule around it.
    const loose = (rule as { style?: CSSStyleDeclaration }).style;
    if (!inner) return loose && parent !== '' && rule.constructor.name === 'CSSNestedDeclarations' ? [{ selector: parent, style: loose }] : [];
    return applies(rule) ? flatten(inner, parent) : [];
  });
}

/** Also finds "::part" inside the ":is(…)" that a nested rule became. */
function targetsOf(selector: string): { readonly host: string; readonly pseudo: string }[] {
  return splitList(selector).flatMap((s) => {
    const plain = s.replace(/^:is\((.*)\)$/, '$1');
    const m = PART.exec(plain);
    return m ? [{ host: plain.slice(0, m.index) || '*', pseudo: m[0] }] : [];
  });
}

const matches = (el: Element, selector: string): boolean => {
  try {
    return el.matches(selector);
  } catch {
    return false;
  }
};

function variablesOf(el: Element, style: string): string {
  const computed = getComputedStyle(el);
  return [...new Set([...style.matchAll(/var\(\s*(--[\w-]+)/g)].map((m) => m[1]))]
    .flatMap((name) => { const value = computed.getPropertyValue(name).trim(); return value ? [`${name}:${value}`] : []; }).join(';');
}

export function partRules(el: Element): PartRule[] {
  if (!el.matches(HAS_PARTS)) return [];
  return Array.from(document.styleSheets).flatMap((sheet) => flatten(sheet.cssRules, '')).flatMap(({ selector, style }) =>
    targetsOf(selector).filter((t) => matches(el, t.host)).map(({ pseudo }) => ({ pseudo, style: style.cssText, variables: variablesOf(el, style.cssText) })));
}
