// Renders useWorkflow inside a real AppProvider with the dev mock's main thread (tests only).
import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { createMockHandlers } from '../dev/mockMain';
import { AppProvider, useApp } from '../state/AppContext';
import type { AppState } from '../state/reducer';
import { useWorkflow } from '../workflow/useWorkflow';
import type { WorkflowDeps } from '../workflow/useWorkflow';
import { createFakeBridge } from './fakeBridge';
import type { FakeBridge, FakeHandlers } from './fakeBridge';

export function workflowBridge(extra: FakeHandlers = {}): FakeBridge {
  const mock = createMockHandlers() as unknown as FakeHandlers;
  const render: FakeHandlers['figma:render'] = () => ({ png: new Uint8Array([7]), width: 2, height: 2 });
  return createFakeBridge({ ...mock, 'figma:render': render, ...extra });
}

// The return type is the hook result plus the bridge.
export function renderWorkflow(initial: AppState, extra: FakeHandlers = {}, deps: WorkflowDeps = {}) {
  const bridge = workflowBridge(extra);
  const wrapper = ({ children }: { children: ReactNode }) => <AppProvider bridge={bridge} initial={initial}>{children}</AppProvider>;
  const hook = renderHook(() => ({ wf: useWorkflow(deps), app: useApp() }), { wrapper });
  return { ...hook, bridge };
}
