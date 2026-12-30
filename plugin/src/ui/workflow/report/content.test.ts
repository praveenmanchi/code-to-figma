// The words of the report for a variant that the code does not have.
import { expect, it } from 'vitest';
import { demoInput } from '../../testing/demoView';
import { inventoryOf } from '../variables/inventory';
import { differencesTable, variableTables, viewsOf } from './content';

it('says that the variant is missing, not only the value', async () => {
  const input = await demoInput();
  const white = variableTables(inventoryOf(input), [])[0].rows.find((r) => r[0].text === 'white')!;
  expect(white.map((c) => c.sub)).toEqual([expect.any(String), 'Variant not in code', 'Variant not in code', expect.stringContaining('Same in code'), 'Variant not in code']);
  const cells = differencesTable(viewsOf(input)).rows.flatMap((r) => r.slice(1));
  expect(cells.some((c) => c.sub === 'Variant not in code')).toBe(true);
});
