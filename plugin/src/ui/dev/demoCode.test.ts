// The sample data has to keep showing what the designs show, so it is run through the real scanner.
import { describe, expect, it } from 'vitest';
import { demoState } from '../testing/demoView';

describe('sample code', () => {
  it('finds the same components in every folder and lines them up', async () => {
    const { mappings, sources } = await demoState();
    expect(sources.map((s) => s.label)).toEqual(['iOS', 'Android', 'Web', 'Shop']);
    const found = Object.fromEntries(mappings.map((m) => [m.name, `${m.links.map((l) => l.sourceId).join(' ')} > ${m.figma?.name}`]));
    expect(found).toEqual({
      Button: 'ios android web web-2 > Button', Card: 'ios android web web-2 > Card', Chip: 'ios android web > Chip',
      Badge: 'ios web > Badge', Toggle: 'ios android web > Switch', TextField: 'ios android web > TextField',
    });
  });
});
