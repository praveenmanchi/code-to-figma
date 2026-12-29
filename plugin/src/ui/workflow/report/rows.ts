// Which pictures of the report stand next to each other (pure).

/** As many cards as fit the width of the report. */
const PER_ROW = 4;

const chunks = <T,>(list: readonly T[]): T[][] => Array.from({ length: Math.ceil(list.length / PER_ROW) }, (_, i) => list.slice(i * PER_ROW, (i + 1) * PER_ROW));

/** One picture per folder on both sides: Figma above code. A single picture from Figma stands for every folder. */
export function pictureRows<T>(figma: readonly T[], code: readonly T[]): T[][] {
  const above = chunks(figma);
  const below = chunks(code);
  return Array.from({ length: Math.max(above.length, below.length) }, (_, i) => [above[i] ?? [], below[i] ?? []]).flat().filter((row) => row.length > 0);
}
