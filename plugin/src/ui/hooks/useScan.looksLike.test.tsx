import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { AppProvider, useApp } from '../state/AppContext';
import { folderWarning } from '../state/reducer';
import { createFakeBridge } from '../testing/fakeBridge';
import { useScan } from './useScan';

describe('useScan', () => {
  it('notices code of another platform than the folder is for', async () => {
    const bridge = createFakeBridge({ 'library:local-summary': () => { throw new Error('none'); } });
    const wrapper = ({ children }: { children: ReactNode }) => <AppProvider bridge={bridge}>{children}</AppProvider>;
    const { result } = renderHook(() => ({ scan: useScan(), app: useApp() }), { wrapper });
    const file = new File(['export function Chip() { return <button className="h-11">x</button>; }'], 'Chip.tsx');
    Object.defineProperty(file, 'webkitRelativePath', { value: 'acme-web/Chip.tsx' });
    act(() => {
      result.current.scan.pick('ios', [file]);
      result.current.scan.pick('web', [file]);
    });
    await act(async () => { await result.current.scan.scanAll(); });
    const warning = (id: string) => folderWarning(result.current.app.state.sources.find((s) => s.id === id)!);
    expect(warning('ios')).toBe('This folder looks like Web code, not iOS.');
    expect(warning('web')).toBeUndefined();
    expect(warning('android')).toBeUndefined();
  });
});
