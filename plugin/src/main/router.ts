// Routes typed UI requests to handlers and turns every outcome into exactly one response message.
import type { MainMessage, RequestMap, RequestType } from '../shared/messages';

export type Handlers = {
  [K in RequestType]: (payload: RequestMap[K]['req']) => Promise<RequestMap[K]['res']>;
};

/** Every request type, checked at compile time: adding one to RequestMap without listing it here is a type error. */
const REQUEST_TYPE_RECORD: Record<RequestType, true> = {
  'storage:get': true,
  'storage:set': true,
  'storage:delete': true,
  'setup:get': true,
  'setup:set': true,
  'library:local-summary': true,
  'library:create-extension': true,
  'diagnostics:run': true,
  'ui:resize': true,
  'variables:catalog': true,
  'variables:usage': true,
  'figma:inspect': true,
  'figma:render': true,
  'changeset:apply': true,
  'report:place': true,
  'branches:list': true,
  'branches:update': true,
};
const REQUEST_TYPES: ReadonlySet<string> = new Set(Object.keys(REQUEST_TYPE_RECORD));

interface RawRequest {
  type: RequestType;
  id: string;
  payload: unknown;
}

function isRequest(msg: unknown): msg is RawRequest {
  if (!msg || typeof msg !== 'object') return false;
  const m = msg as Record<string, unknown>;
  return typeof m.type === 'string' && REQUEST_TYPES.has(m.type) && typeof m.id === 'string' && m.id.length > 0;
}

export function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  return 'Unexpected error';
}

export function createRouter(handlers: Handlers): (msg: unknown) => Promise<MainMessage | null> {
  return async (msg) => {
    if (!isRequest(msg)) return null;
    const handler = handlers[msg.type] as (payload: unknown) => Promise<unknown>;
    try {
      const data = await handler(msg.payload ?? {});
      return { type: 'response', id: msg.id, ok: true, data: data ?? null };
    } catch (error: unknown) {
      return { type: 'response', id: msg.id, ok: false, error: errorMessage(error) };
    }
  };
}
