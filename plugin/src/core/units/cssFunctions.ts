import { oklchToSrgb } from './colorSpaces';
import { clamp01, type RGBA } from './rgba';

const NUMBER_RE = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/i;
const FUNC_RE = /^(rgba?|hsla?|oklch)\(\s*([^()]*?)\s*\)$/i;
const OKLCH_CHROMA_PERCENT_SCALE = 0.4;

type Token = { readonly value: number; readonly unit: string } | 'none';

/** Parse a single numeric token like `50%`, `120deg`, `.5`, `none`. */
function parseToken(raw: string): Token | null {
  if (raw.toLowerCase() === 'none') return 'none';
  const m = NUMBER_RE.exec(raw);
  if (!m) return null;
  const unit = raw.slice(m[0].length).toLowerCase();
  if (!/^(%|deg|rad|grad|turn)?$/.test(unit)) return null;
  const value = Number(m[0]);
  return Number.isFinite(value) ? { value, unit } : null;
}

type Args = { readonly channels: readonly Token[]; readonly alpha: Token | null };

/** Split a function body into 3 channel tokens + optional alpha (comma or space/slash syntax). */
function splitArgs(body: string): Args | null {
  const hasComma = body.includes(',');
  let parts: string[];
  let alphaRaw: string | null = null;
  if (hasComma) {
    if (body.includes('/')) return null;
    parts = body.split(',').map((p) => p.trim());
    if (parts.length === 4) alphaRaw = parts.pop() ?? null;
  } else {
    const [main, alpha, ...rest] = body.split('/');
    if (rest.length > 0) return null;
    if (alpha !== undefined) alphaRaw = alpha.trim();
    parts = main.trim().split(/\s+/);
  }
  if (parts.length !== 3 || alphaRaw === '') return null;
  const channels = parts.map(parseToken);
  const alpha = alphaRaw === null ? null : parseToken(alphaRaw);
  if (channels.some((c) => c === null) || (alphaRaw !== null && alpha === null)) return null;
  return { channels: channels as Token[], alpha };
}

function alphaValue(t: Token | null): number | null {
  if (t === null) return 1;
  if (t === 'none') return 0;
  if (t.unit === '%') return clamp01(t.value / 100);
  return t.unit === '' ? clamp01(t.value) : null;
}

function rgbChannel(t: Token): number | null {
  if (t === 'none') return 0;
  if (t.unit === '%') return clamp01(t.value / 100);
  return t.unit === '' ? clamp01(t.value / 255) : null;
}

function hueDegrees(t: Token): number | null {
  if (t === 'none') return 0;
  switch (t.unit) {
    case '':
    case 'deg':
      return t.value;
    case 'rad':
      return (t.value * 180) / Math.PI;
    case 'grad':
      return t.value * 0.9;
    case 'turn':
      return t.value * 360;
    default:
      return null;
  }
}

function percentOnly(t: Token): number | null {
  if (t === 'none') return 0;
  return t.unit === '%' ? clamp01(t.value / 100) : null;
}

function buildRgb(args: Args): RGBA | null {
  const [r, g, b] = args.channels.map(rgbChannel);
  const a = alphaValue(args.alpha);
  if (r === null || g === null || b === null || a === null) return null;
  return { r, g, b, a };
}

/** HSL → sRGB (CSS Color 4 reference algorithm). `s`, `l` are 0–1. */
export function hslToRgb(hDeg: number, s: number, l: number, alpha = 1): RGBA {
  const h = ((hDeg % 360) + 360) % 360;
  const f = (n: number): number => {
    const k = (n + h / 30) % 12;
    const amp = s * Math.min(l, 1 - l);
    return clamp01(l - amp * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
  };
  return { r: f(0), g: f(8), b: f(4), a: clamp01(alpha) };
}

function buildHsl(args: Args): RGBA | null {
  const [hT, sT, lT] = args.channels;
  const h = hueDegrees(hT);
  const s = percentOnly(sT);
  const l = percentOnly(lT);
  const a = alphaValue(args.alpha);
  if (h === null || s === null || l === null || a === null) return null;
  return hslToRgb(h, s, l, a);
}

function oklchLightness(t: Token): number | null {
  if (t === 'none') return 0;
  if (t.unit === '%') return t.value / 100;
  return t.unit === '' ? t.value : null;
}

function oklchChroma(t: Token): number | null {
  if (t === 'none') return 0;
  if (t.unit === '%') return (t.value / 100) * OKLCH_CHROMA_PERCENT_SCALE;
  return t.unit === '' ? t.value : null;
}

function buildOklch(args: Args, commaSyntax: boolean): RGBA | null {
  if (commaSyntax) return null;
  const [lT, cT, hT] = args.channels;
  const l = oklchLightness(lT);
  const c = oklchChroma(cT);
  const h = hueDegrees(hT);
  const a = alphaValue(args.alpha);
  if (l === null || c === null || h === null || a === null) return null;
  return oklchToSrgb(l, c, h, a);
}

/** Parse `rgb()`, `rgba()`, `hsl()`, `hsla()`, `oklch()`. Returns null on anything malformed. */
export function parseColorFunction(input: string): RGBA | null {
  const m = FUNC_RE.exec(input);
  if (!m) return null;
  const name = m[1].toLowerCase();
  const args = splitArgs(m[2]);
  if (!args) return null;
  if (name.startsWith('rgb')) return buildRgb(args);
  if (name.startsWith('hsl')) return buildHsl(args);
  return buildOklch(args, m[2].includes(','));
}
