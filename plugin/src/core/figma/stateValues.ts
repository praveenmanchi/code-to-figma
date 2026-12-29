// Variant state vocabulary shared by snapshotToSpec and variant picking (Plugin API and REST).
import type { SpecState } from '../../shared/spec';

/** Variant property names that carry the interaction state. */
export const STATE_PROP = /^(state|status|interaction)$/i;

const STATE_VALUES: Readonly<Record<string, SpecState>> = {
  default: 'default', rest: 'default', enabled: 'default', idle: 'default', normal: 'default',
  pressed: 'pressed', active: 'pressed',
  hover: 'hover', hovered: 'hover',
  focus: 'focused', focused: 'focused',
  disabled: 'disabled', inactive: 'disabled',
  selected: 'selected', on: 'selected', checked: 'selected', 'active-selected': 'selected',
};

/** Maps a variant value such as "Hovered" or "Active selected" to a SpecState. */
export function mapStateValue(value: string): SpecState | undefined {
  const key = value.trim().toLowerCase().replace(/[\s_]+/g, '-');
  return STATE_VALUES[key];
}

/** True when the variant property name is a state property ("State", "Status", "Interaction"). */
export const isStateProp = (name: string): boolean => STATE_PROP.test(name.trim());
