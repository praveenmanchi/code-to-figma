// The windows of preview frames: nothing they send is a message from Figma.
const windows = new WeakSet<object>();

export function markSandboxWindow(target: Window | null): void {
  if (target) windows.add(target);
}

export const isSandboxWindow = (source: MessageEventSource | null): boolean => source !== null && windows.has(source);
