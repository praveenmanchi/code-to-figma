import { describe, expect, it } from 'vitest';
import type { DiscoveredComponent, Platform } from '../../shared/types';
import { groupComponents, groupComponentsBySource, normalizeComponentName } from './group';

describe('normalizeComponentName', () => {
  it.each([
    ['Button', 'button'],
    ['AcmeButton', 'button'],
    ['DSButton', 'button'],
    ['ACButton', 'button'],
    ['AppCard', 'card'],
    ['PrimaryButtonView', 'button'],
    ['btn_primary', 'button'],
    ['view_button', 'button'],
    ['layout_card', 'card'],
    ['item_list_row', 'listitem'],
    ['ListRow', 'listitem'],
    ['list-item', 'listitem'],
    ['AvatarComponent', 'avatar'],
    ['ProductCell', 'product'],
    ['ChipWidget', 'chip'],
    ['Toggle', 'toggle'],
    ['Switch', 'toggle'],
    ['DSSwitch', 'toggle'],
    ['TextField', 'textfield'],
    ['Input', 'textfield'],
    ['EditText', 'textfield'],
    ['TextInput', 'textfield'],
    ['TextInputLayout', 'textfield'],
    ['UITextField', 'textfield'],
    ['text_input', 'textfield'],
    ['Btn', 'button'],
    ['View', 'view'],
    ['NavigationBar', 'navigationbar'],
    ['  ', ''],
    ['', ''],
  ])('%s -> %s', (input, expected) => {
    expect(normalizeComponentName(input)).toBe(expected);
  });
});

function comp(name: string, platform: Platform, file = `${name}.x`): DiscoveredComponent {
  return {
    name,
    key: normalizeComponentName(name),
    platform,
    stack: platform === 'ios' ? 'swiftui' : platform === 'android' ? 'android-xml' : 'react',
    file,
    line: 1,
    variantHints: [],
    tokenRefs: [],
  };
}

describe('groupComponents', () => {
  it('groups across platforms and sorts by platform count then name', () => {
    const input = [
      comp('Avatar', 'web'),
      comp('AcmeButtonView', 'ios'),
      comp('btn_primary', 'android'),
      comp('Button', 'web'),
      comp('Toggle', 'ios'),
      comp('Switch', 'web'),
      comp('Badge', 'web'),
    ];
    const groups = groupComponents(input);
    expect(groups.map((g) => g.key)).toEqual(['button', 'toggle', 'avatar', 'badge']);
    const button = groups[0];
    expect(button.displayName).toBe('Button');
    expect(Object.keys(button.byPlatform).sort()).toEqual(['android', 'ios', 'web']);
    expect(groups[1].displayName).toBe('Toggle');
  });

  it('keeps the first component per platform and does not mutate input', () => {
    const a = comp('Button', 'web', 'a.tsx');
    const b = comp('DSButton', 'web', 'b.tsx');
    const input = Object.freeze([a, b]);
    const groups = groupComponents(input);
    expect(groups).toHaveLength(1);
    expect(groups[0].byPlatform.web?.file).toBe('a.tsx');
  });

  it('title-cases the key when no name matches it', () => {
    const groups = groupComponents([comp('card_header', 'android')]);
    expect(groups[0].key).toBe('cardheader');
    expect(groups[0].displayName).toBe('Cardheader');
  });

  it('skips components with empty keys', () => {
    expect(groupComponents([{ ...comp('x', 'web'), key: '' }])).toEqual([]);
  });
});

describe('display name casing', () => {
  it('keeps the code casing from a prefixed or suffixed name', () => {
    const c = (name: string, platform: 'ios' | 'android' | 'web', key: string) => ({ name, key, platform, stack: 'swiftui' as const, file: 'f', line: 1, variantHints: [], tokenRefs: [] });
    const [g] = groupComponents([c('TextFieldView', 'ios', 'textfield'), c('text_field', 'android', 'textfield')]);
    expect(g.displayName).toBe('TextField');
  });
});

describe('groupComponentsBySource', () => {
  it('keeps sources of one platform apart and every same-key component', () => {
    const groups = groupComponentsBySource([
      { id: 'web', components: [comp('PrimaryButton', 'web', 'a.tsx'), comp('Button', 'web', 'b.tsx'), comp('Card', 'web')] },
      { id: 'web-2', components: [comp('Button', 'web', 'c.tsx'), { ...comp('x', 'web'), key: '' }] },
    ]);
    expect(groups.map((g) => g.key)).toEqual(['button', 'card']);
    expect(groups[0].displayName).toBe('Button');
    expect(groups[0].bySource.get('web')?.map((c) => c.name)).toEqual(['PrimaryButton', 'Button']);
    expect(groups[0].bySource.get('web-2')?.map((c) => c.file)).toEqual(['c.tsx']);
  });
});
