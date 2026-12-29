// Fake FigmaRestClient for UI tests.
import { vi } from 'vitest';
import type { FigmaRestClient, LocalVariablesResponse } from '../../core/figma/rest';

export const FILE_KEY = 'AbCdEfGhIjKlMnOpQrStUv';
export const FILE_URL = `https://www.figma.com/design/${FILE_KEY}/Acme-DS`;

export const brandVariables: LocalVariablesResponse = {
  status: 200,
  error: false,
  meta: {
    variables: {},
    variableCollections: {
      'VariableCollectionId:1:1': {
        id: 'VariableCollectionId:1:1', key: 'k1', name: 'Brand', defaultModeId: '1:0', remote: false, hiddenFromPublishing: false,
        modes: [{ modeId: '1:0', name: 'Acme' }, { modeId: '1:1', name: 'Nova' }],
        variableIds: ['v1', 'v2'],
      },
    },
  },
} as unknown as LocalVariablesResponse;

export function fakeClient(overrides: Partial<FigmaRestClient> = {}): FigmaRestClient {
  return {
    me: vi.fn(async () => ({ id: '1', email: 'x@example.com', handle: 'Designer' })),
    file: vi.fn(async () => ({ name: 'Acme DS', lastModified: '2026-12-24T10:00:00Z', version: '7' })),
    components: vi.fn(async () => ({ meta: { components: [
      { key: 'c1', name: 'Size=md', node_id: '1:2', file_key: FILE_KEY, containing_frame: { containingStateGroup: { name: 'Button' } } },
      { key: 'c2', name: 'Divider', node_id: '1:3', file_key: FILE_KEY },
    ] } })),
    componentSets: vi.fn(async () => ({ meta: { component_sets: [{ key: 's1', name: 'Button', node_id: '1:1', file_key: FILE_KEY }] } })),
    localVariables: vi.fn(async () => brandVariables),
    postVariables: vi.fn(async () => ({ status: 200, error: false, meta: { tempIdToRealId: {} } })),
    ...overrides,
  } as FigmaRestClient;
}
