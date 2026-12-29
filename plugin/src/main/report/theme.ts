// Colours, labels and small pure formatters for the canvas audit report ("07 · Canvas report").
import type { DiffStatus, ReportItem } from '../../shared/spec';
import { parseCssColor } from '../../core/units/color';

export interface Rgb {
  readonly r: number;
  readonly g: number;
  readonly b: number;
}

export const COLORS = {
  white: '#FFFFFF',
  border: '#E4E4E7',
  surface: '#FAFAFA',
  muted: '#71717A',
  text: '#18181B',
  brand: '#0066FF',
  brandBg: '#E8F0FF',
  brandText: '#0052CC',
  violet: '#7C3AED',
  violetBg: '#FAF5FF',
  green: '#16A34A',
  greenBg: '#F0FDF4',
  amber: '#B45309',
  amberBg: '#FFFBEB',
  red: '#DC2626',
  redBg: '#FEF2F2',
  zinc: '#52525B',
  zincBg: '#F4F4F5',
} as const;

export const LAYOUT = { frameWidth: 1100, padding: 40, gap: 24, radius: 24, frameGap: 80 } as const;

/** #RRGGBB (or any CSS colour) → Figma RGB. Unparseable input falls back to mid grey so a bad row never breaks the report. */
export function rgb(hex: string): Rgb {
  const c = parseCssColor(hex);
  return c ? { r: c.r, g: c.g, b: c.b } : { r: 0.5, g: 0.5, b: 0.5 };
}

export interface Tone {
  readonly label: string;
  readonly fg: string;
  readonly bg: string;
}

export const STATUS_TONES: Readonly<Record<DiffStatus, Tone>> = {
  match: { label: 'Match', fg: COLORS.green, bg: COLORS.greenBg },
  near: { label: 'Near', fg: COLORS.amber, bg: COLORS.amberBg },
  mismatch: { label: 'Mismatch', fg: COLORS.red, bg: COLORS.redBg },
  'missing-in-figma': { label: 'Missing in Figma', fg: COLORS.violet, bg: COLORS.violetBg },
  'missing-in-code': { label: 'Missing in code', fg: COLORS.violet, bg: COLORS.violetBg },
  unbound: { label: 'Unbound', fg: COLORS.zinc, bg: COLORS.zincBg },
};

export const STAT_TONES: ReadonlyArray<{ readonly key: keyof ReportItem['counts']; readonly label: string; readonly fg: string }> = [
  { key: 'match', label: 'Match', fg: COLORS.green },
  { key: 'near', label: 'Near', fg: COLORS.amber },
  { key: 'mismatch', label: 'Mismatch', fg: COLORS.red },
  { key: 'missing', label: 'Missing variable', fg: COLORS.violet },
];

/** "2026-12-24T10:00:00Z" → "2026-12-24"; anything else is shown as given. */
export function formatDate(iso: string): string {
  return /^\d{4}-\d{2}-\d{2}/.test(iso) ? iso.slice(0, 10) : iso;
}

/** Right edge of existing content plus the frame gap; 0 on an empty page. */
export function startX(children: ReadonlyArray<{ readonly x: number; readonly width: number }>): number {
  if (children.length === 0) return 0;
  return Math.max(...children.map((c) => c.x + c.width)) + LAYOUT.frameGap;
}
