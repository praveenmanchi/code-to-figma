import { expect, it } from 'vitest';
import { browserStore } from './browserStore';

it('keeps values in the browser', () => {
  const store = browserStore(localStorage);
  expect(store.get('c2f.x')).toBeUndefined();
  store.set('c2f.x', { a: [1] });
  expect(browserStore(localStorage).get('c2f.x')).toEqual({ a: [1] });
  store.delete('c2f.x');
  expect(store.get('c2f.x')).toBeUndefined();
});
