// Loads the fonts the report uses. Inter (4 styles) is required; Roboto Mono is used for values when available.
export const INTER_STYLES = ['Regular', 'Medium', 'Semi Bold', 'Bold'] as const;
export type InterStyle = (typeof INTER_STYLES)[number];

export interface ReportFonts {
  readonly inter: (style: InterStyle) => FontName;
  readonly mono: FontName;
}

export const INTER_MISSING_MESSAGE =
  'The report needs the Inter font (Regular, Medium, Semi Bold and Bold), which is not available in this Figma.';

const MONO: FontName = { family: 'Roboto Mono', style: 'Regular' };

const has = (fonts: readonly Font[], f: FontName): boolean =>
  fonts.some((x) => x.fontName.family === f.family && x.fontName.style === f.style);

export async function loadReportFonts(): Promise<ReportFonts> {
  const available = await figma.listAvailableFontsAsync();
  const inter = (style: InterStyle): FontName => ({ family: 'Inter', style });
  const missing = INTER_STYLES.filter((s) => !has(available, inter(s)));
  if (missing.length > 0) throw new Error(`${INTER_MISSING_MESSAGE} Missing: ${missing.join(', ')}.`);
  const mono = has(available, MONO) ? MONO : inter('Regular');
  try {
    await Promise.all([...INTER_STYLES.map(inter), mono].map((f) => figma.loadFontAsync(f)));
  } catch (error: unknown) {
    const reason = error instanceof Error ? error.message : 'unknown error';
    throw new Error(`Could not load the report fonts: ${reason}`);
  }
  return { inter, mono };
}
