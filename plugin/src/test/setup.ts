import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// Vitest runs without globals, so Testing Library cannot register its own
// automatic cleanup. Unmount rendered trees after every test.
afterEach(() => {
  cleanup();
});

// jsdom 25 does not implement Blob.text()/arrayBuffer(), which every browser
// Figma supports does. Polyfill them via FileReader for the jsdom environment.
function readBlob<T extends string | ArrayBuffer>(blob: Blob, mode: 'text' | 'buffer'): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as T);
    reader.onerror = () => reject(reader.error ?? new Error('FileReader failed'));
    if (mode === 'text') reader.readAsText(blob);
    else reader.readAsArrayBuffer(blob);
  });
}

if (typeof Blob !== 'undefined' && typeof FileReader !== 'undefined') {
  if (typeof Blob.prototype.text !== 'function') {
    Object.defineProperty(Blob.prototype, 'text', {
      configurable: true,
      value(this: Blob) {
        return readBlob<string>(this, 'text');
      },
    });
  }
  if (typeof Blob.prototype.arrayBuffer !== 'function') {
    Object.defineProperty(Blob.prototype, 'arrayBuffer', {
      configurable: true,
      value(this: Blob) {
        return readBlob<ArrayBuffer>(this, 'buffer');
      },
    });
  }
}
